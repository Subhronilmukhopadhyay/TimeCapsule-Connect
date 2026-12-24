/** "Right here", "120 m away", "3.4 km away" */
export const formatDistance = (metres) => {
  if (metres < 15) return 'Right here';
  if (metres < 995) return `${Math.round(metres / 10) * 10} m away`;
  return `${(metres / 1000).toFixed(metres < 9950 ? 1 : 0)} km away`;
};
