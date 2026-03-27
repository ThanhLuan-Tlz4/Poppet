export const toFormData = (
  obj: Record<string, any>,
  mediaKey: string = "media"
) => {
  const formData = new FormData();

  Object.entries(obj).forEach(([key, value]) => {
    
    if (Array.isArray(value)) {
      
      value.forEach((item) => {

        if (item instanceof File) {
          formData.append("media", item);
        } else {
          formData.append(key, String(item));
        }
      });
    }

    else if (value instanceof File) {
      formData.append(key, value);
    }

    // 👉 null / undefined skip
    else if (value !== null && value !== undefined) {
      formData.append(key, String(value));
    }
  });

  return formData;
};