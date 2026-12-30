/**
 * Floor plan of each apartment size, cut from the approved apartment floor drawing
 * (docs/Apartment Floor Plan (1).png). The 658 and 1,381 sq ft plans are cut
 * from their own detailed approved drawings.
 */
export type HomePlan = {
  image: string;
  /** Intrinsic width / height. */
  ratio: number;
  /** Marker positions in % of the image, in the order of the residence's rooms. Empty for Signature Glass homes, which have no interior renders yet. */
  spots: readonly (readonly [x: number, y: number])[];
};

const homePlan = (file: string, ratio: number, spots: HomePlan['spots']): HomePlan => ({
  image: `/assets/aureum/approved/floor-plans/homes/aureum-${file}-sq-ft-plan.webp`,
  ratio,
  spots,
});

/** Keyed by size in sq ft. */
export const HOME_PLANS: Readonly<Record<number, HomePlan>> = {
  421: homePlan('421', 1065 / 1800, [[14, 36], [70, 70], [9, 47]]),
  426: homePlan('426', 1096 / 1800, [[86, 36], [25, 70], [91, 47]]),
  622: homePlan('622', 758 / 1800, [[12, 60], [22, 48], [84, 80]]),
  658: homePlan('658', 713 / 1631, [[12, 57], [23, 44], [77, 82]]),
  668: homePlan('668', 734 / 1800, [[82, 57], [15, 44], [16, 80]]),
  681.5: homePlan('681-5', 823 / 1800, [[12, 60], [23, 48], [81, 80]]),
  1103: homePlan('1103', 1800 / 1322, [[35, 36], [24, 90], [29, 57]]),
  1244: homePlan('1244', 1443 / 1800, [[85, 87], [13, 48], [7, 60]]),
  1259.5: homePlan('1259-5', 1800 / 1429, [[74, 83], [31, 37], [60, 7]]),
  1256: homePlan('1256', 1800 / 1444, [[74, 85], [31, 37], [59, 8]]),
  1316: homePlan('1316', 1364 / 1800, [[68, 21], [37, 71], [8, 43]]),
  1381: homePlan('1381', 1375 / 1655, [[71, 85], [19, 39], [12, 57]]),
  1491: homePlan('1491', 1259 / 1800, []),
  1727: homePlan('1727', 1125 / 1800, []),
};
