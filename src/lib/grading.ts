/** Turns "A B c d" or "ABCD" into ['A','B','C','D']. Use '-' for a blank answer. */
export function parseAnswers(input: string): string[] {
  return input.toUpperCase().replace(/[^A-E-]/g, '').split('').filter(Boolean);
}

export function grade(key: string[], answers: string[]) {
  let correct = 0;
  key.forEach((k, i) => {
    if (answers[i] === k) correct += 1;
  });
  const total = key.length;
  const percent = total ? Math.round((correct / total) * 1000) / 10 : 0;
  return { correct, total, percent };
}
