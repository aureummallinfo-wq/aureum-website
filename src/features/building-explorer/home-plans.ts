/**
 * Floor plan of each apartment size, cut from the approved apartment floor drawing
 * (docs/Apartment Floor Plan (1).png). The 658 and 1,381 sq ft homes have their own detailed
 * approved plan, which is the residence cutaway in experience-data.ts.
 */
export type HomePlan = {
  image: string;
  /** Intrinsic width / height. */
  ratio: number;
  /** Marker positions in % of the image, in the order of the residence's rooms. */
  spots: readonly (readonly [x: number, y: number])[];
};

const homePlan = (file: string, ratio: number, spots: HomePlan['spots']): HomePlan => ({
  image: `/assets/aureum/approved/floor-plans/homes/aureum-${file}-sq-ft-plan.webp`,
  ratio,
  spots,
});

/** Keyed by size in sq ft. */
export const HOME_PLANS: Readonly<Record<number, HomePlan>> = {
  421: homePlan('421', 1065 / 1800, [[14, 36], [70, 70], [28, 10]]),
  426: homePlan('426', 1096 / 1800, [[86, 36], [25, 70], [69, 10]]),
  622: homePlan('622', 758 / 1800, [[32, 91], [22, 48], [82, 91]]),
  668: homePlan('668', 734 / 1800, [[25, 69], [15, 44], [69, 92]]),
  681.5: homePlan('681-5', 823 / 1800, [[76, 65], [23, 48], [36, 92]]),
  1103: homePlan('1103', 1800 / 1322, [[35, 36], [24, 90], [59, 24]]),
  1244: homePlan('1244', 1443 / 1800, [[85, 87], [13, 48], [53, 91]]),
  1259.5: homePlan('1259-5', 1800 / 1429, [[74, 83], [31, 37], [93, 51]]),
  1256: homePlan('1256', 1800 / 1444, [[74, 85], [31, 37], [93, 52]]),
  1316: homePlan('1316', 1364 / 1800, [[68, 21], [37, 71], [53, 7]]),
  1491: homePlan('1491', 1259 / 1800, [[67, 88], [24, 93], [78, 7]]),
  1727: homePlan('1727', 1125 / 1800, [[50, 34], [33, 54], [84, 94]]),
};
