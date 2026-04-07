export interface RandomNumberParams {
  min?: number;
  max?: number;
}

export async function randomNumber(params: RandomNumberParams) {
  const min = params.min ?? 1;
  const max = params.max ?? 100;

  if (min >= max) {
    throw new Error('min must be less than max');
  }

  const result = Math.floor(Math.random() * (max - min + 1)) + min;

  return { result, min, max };
}
