export const getChartColor = (rating: number) => {
  const colorByRating: Record<number, string> = {
    0: "#BFC5CB",
    1: "#CC5C5C",
    2: "#D98F4F",
    3: "#D1BC4F",
    4: "#8FC65C",
    5: "#4FB57C",
  };

  return colorByRating[rating];
};
