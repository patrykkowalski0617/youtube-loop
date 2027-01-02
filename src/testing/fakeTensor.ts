export class FakeTensor {
  readonly data: Float32Array;
  readonly dims: number[];
  constructor(_type: string, data: Float32Array, dims: number[]) {
    this.data = data;
    this.dims = dims;
  }
}
