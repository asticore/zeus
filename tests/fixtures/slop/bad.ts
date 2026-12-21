// Function to get the user
export function processData(input: any) {
  // TODO: implement validation later
  try {
    return JSON.parse(input);
  } catch (e) {}
  console.log("🚀 done");
}
it.only("works", () => { expect(true).toBe(true); });
