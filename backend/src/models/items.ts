import { pool } from "../config/db";

/* =========================
   GET ALL (pagination + media + price after discount)
========================= */
export const getAllItems = async (limit: number, offset: number) => {
  const dataResult = await pool.query(
    `
    SELECT 
      i.*,
      (i.price * (1 - i.discount_percent / 100)) AS final_price,

      c.name AS category_name,
      b.name AS brand_name,
      ic.name AS item_category_name,

      COALESCE(
        json_agg(
          json_build_object(
            'id', im.id,
            'media_url', im.media_url,
            'is_main', im.is_main
          )
        ) FILTER (WHERE im.id IS NOT NULL),
        '[]'
      ) AS media

    FROM items i
    LEFT JOIN categories c ON i.category_id = c.id
    LEFT JOIN brands b ON i.brand_id = b.id
    LEFT JOIN item_categories ic ON i.item_categories_id = ic.id
    LEFT JOIN item_media im ON i.id = im.item_id

    WHERE i.is_active = TRUE

    GROUP BY i.id, c.name, b.name, ic.name
    ORDER BY i.created_at DESC
    LIMIT $1 OFFSET $2
  `,
    [limit, offset]
  );

  const totalResult = await pool.query(
    "SELECT COUNT(*) as total FROM items WHERE is_active = TRUE"
  );

  return {
    data: dataResult.rows,
    total: Number(totalResult.rows[0].total),
  };
};

/* =========================
   GET BY ID
========================= */
export const getItemById = async (id: string) => {
  const result = await pool.query(
    `
    SELECT 
      i.*,
      (i.price * (1 - i.discount_percent / 100)) AS final_price,

      c.name AS category_name,
      b.name AS brand_name,
      ic.name AS item_category_name,

      COALESCE(
        json_agg(
          json_build_object(
            'id', im.id,
            'media_url', im.media_url,
            'is_main', im.is_main
          )
        ) FILTER (WHERE im.id IS NOT NULL),
        '[]'
      ) AS media

    FROM items i
    LEFT JOIN categories c ON i.category_id = c.id
    LEFT JOIN brands b ON i.brand_id = b.id
    LEFT JOIN item_categories ic ON i.item_categories_id = ic.id
    LEFT JOIN item_media im ON i.id = im.item_id

    WHERE i.id = $1

    GROUP BY i.id, c.name, b.name, ic.name
  `,
    [id]
  );

  return result.rows[0];
};

/* =========================
   CREATE
========================= */
export const createItem = async (data: {
  name: string;
  price: number;
  image_url?: string;
  description?: string;
  stock?: number;
  discount_percent?: number;
  category_id?: string | null;
  item_categories_id?: string | null;
  brand_id?: string | null;
}) => {
  const result = await pool.query(
    `INSERT INTO items (
        name,
        price,
        image_url,
        description,
        stock,
        discount_percent,
        category_id,
        item_categories_id,
        brand_id
     )
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
     RETURNING *`,
    [
      data.name,
      data.price,
      data.image_url || null,
      data.description || null,
      data.stock ?? 0,
      data.discount_percent ?? 0,
      data.category_id || null,
      data.item_categories_id || null,
      data.brand_id || null,
    ]
  );

  return result.rows[0];
};

/* =========================
   UPDATE (dynamic)
========================= */
export const updateItem = async (
  id: string,
  data: {
    name?: string;
    price?: number;
    description?: string;
    stock?: number;
    is_active?: boolean;
    discount_percent?: number;
    category_id?: string | null;
    item_categories_id?: string | null;
    brand_id?: string | null;
    image_url?: string;
  }
) => {
  const fields: string[] = [];
  const values: any[] = [];
  let index = 1;

  for (const key in data) {
    fields.push(`${key} = $${index}`);
    values.push((data as any)[key]);
    index++;
  }

  if (fields.length === 0) return null;

  const query = `
    UPDATE items
    SET ${fields.join(", ")}
    WHERE id = $${index}
    RETURNING *
  `;

  values.push(id);

  const result = await pool.query(query, values);
  return result.rows[0];
};

/* =========================
   DELETE (soft delete)
========================= */
export const deleteItem = async (id: string) => {
  const result = await pool.query(
    `UPDATE items 
     SET is_active = FALSE 
     WHERE id = $1 
     RETURNING *`,
    [id]
  );

  return result.rows[0];
};