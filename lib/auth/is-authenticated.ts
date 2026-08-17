// const KEY = "is_authenticated";
// export function getIsAuthenticated(): string | null | undefined {
//   console.log("🐸 Get isAuth key set [started]", localStorage.getItem(KEY))
//   if (typeof window === "undefined") {
//     return null
//   } else { 
//     return localStorage.getItem(KEY); 
//   }
// }
// export function setIsAuthenticated(): void {
//   console.log("🐸 isAuth key set [started]")

//   if (typeof window === "undefined") return;
//   // if (token) localStorage.setItem(KEY, "true");
//   // else localStorage.removeItem(KEY);
//   localStorage.setItem(KEY, "true");
//   console.log("🐸 isAuth key set")
// }
// export function clearIsAuthenticated(): void {
//   if (typeof window !== "undefined") localStorage.removeItem(KEY);
// }


import Cookies from "js-cookie";

const KEY = "is_authenticated";
export function getIsAuthenticated(): string | null {
  return Cookies.get(KEY) ?? null;
}
export function setIsAuthenticated(): void {
  Cookies.set(KEY, "true", { sameSite: "lax", secure: true ,expires: 30});
}
export function clearIsAuthenticated(): void {
  Cookies.remove(KEY);
}