export const getMessageTarget = (routeTail = "") => routeTail.split("/").filter(Boolean)[0] || null;
