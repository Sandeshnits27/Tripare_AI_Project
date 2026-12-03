import { compareHotelResults } from "./compare";
import type { Hotel } from "./types";

const supplierA = (price: number, name = "Hotel A"): Hotel[] => [
  { hotelId: "a", name, price, supplier: "Supplier A" }
];
const supplierB = (price: number, name = "Hotel B"): Hotel[] => [
  { hotelId: "b", name, price, supplier: "Supplier B" }
];

describe("compareHotelResults", () => {
  test("returns Supplier A when cheaper", () => {
    expect(compareHotelResults(supplierA(100), supplierB(150))).toMatchObject({ supplier: "Supplier A" });
  });
  test("returns Supplier B when cheaper", () => {
    expect(compareHotelResults(supplierA(150), supplierB(100))).toMatchObject({ supplier: "Supplier B" });
  });
  test("uses Supplier A for an equal rate", () => {
    expect(compareHotelResults(supplierA(100), supplierB(100))).toMatchObject({ supplier: "Supplier A" });
  });
  test("uses available result when Supplier A fails", () => {
    expect(compareHotelResults(null, supplierB(100))).toMatchObject({ supplier: "Supplier B" });
  });
  test("returns an error result when both fail", () => {
    expect(compareHotelResults(null, null)).toEqual({ error: "Both suppliers failed" });
  });
  test("uses available result when one is empty", () => {
    expect(compareHotelResults([], supplierB(100))).toMatchObject({ supplier: "Supplier B" });
  });
  test("returns no hotels for two empty responses", () => {
    expect(compareHotelResults([], [])).toEqual({ message: "No hotels found" });
  });
});
