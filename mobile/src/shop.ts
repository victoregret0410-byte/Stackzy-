export const ads = false,
  shop = false;
export async function reward(): Promise<boolean> {
  return false;
}
export async function privacy() {}
export async function offer(): Promise<{ owned: boolean; price?: string }> {
  return { owned: false };
}
export async function buy(restore: boolean): Promise<boolean> {
  return false;
}
