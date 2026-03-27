import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import userRouter from "./routers/user";
import authRouter from "./routers/auth";
import categoriesRouter from "./routers/categories";
import itemCategoriesRouter from "./routers/item_categories"
import brandRouter from "./routers/brands"
import itemsRouter from "./routers/items";
import petsRouter from "./routers/pets";
import petTypesRouter from "./routers/pet_types";
import ratingRouter from "./routers/rating";
import ordersRouter from "./routers/orders";
import cartRouter from "./routers/cart"
import searchRouter from "./routers/search"

const app = express();

app.use(express.json());

app.use(cors({
  origin: "http://localhost:5173",
  credentials: true
}));

app.use(cookieParser());

app.use("/api/users", userRouter);
app.use("/api/auth", authRouter);
app.use("/api/categories", categoriesRouter);
app.use("/api/item_categories", itemCategoriesRouter);
app.use("/api/brands", brandRouter);
app.use("/api/items", itemsRouter);
app.use("/api/pets", petsRouter);
app.use("/api/pet_types", petTypesRouter);
app.use("/api/ratings", ratingRouter);
app.use("/api/orders", ordersRouter);
app.use("/api/cart", cartRouter);
app.use("/api/search",searchRouter);

app.listen(process.env.PORT || 5000, () => {
  console.log("Server is running on port " + (process.env.PORT || 5000));
});