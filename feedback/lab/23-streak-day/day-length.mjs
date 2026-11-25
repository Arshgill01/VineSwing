const hour = 1000 * 60 * 60;

function evaluate(ageHours) {
  const now = new Date('2026-11-25T19:00:00Z');
  const postCreatedAtDate = new Date(now.getTime() - ageHours * hour);
  const diffTime = Math.abs(now.getTime() - postCreatedAtDate.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 26));
  return {
    ageHours,
    diffDays,
    skipped: diffDays > 1,
  };
}

for (const ageHours of [23, 24, 25, 26, 27]) {
  console.log(JSON.stringify(evaluate(ageHours)));
}
