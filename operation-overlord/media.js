// Web builds request media on demand. The local entry supplies the same assets from memory.
export const media = {
  martin: '../assets/cast/martin.webp',
  async squad() {
    return (await fetch('squad.mp3')).arrayBuffer();
  },
  async voices() {
    const response = await fetch('voices.mp3');
    return response.arrayBuffer();
  },
};
