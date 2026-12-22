// Free clips from mixkit.co (Mixkit License). Download them into public/videos for production.
export const clip = (id) => ({
  poster: `https://assets.mixkit.co/videos/${id}/${id}-thumb-360-0.jpg`,
  sources: [720, 360].map((q) => `https://assets.mixkit.co/videos/${id}/${id}-${q}.mp4`),
});

// Self-hosted media (recommended for production). Put files in public/videos and use:
//   export const local = (name) => ({ poster: `/videos/${name}.jpg`, sources: [`/videos/${name}.mp4`] });
// then in Hero.jsx:  const heroMedia = local("elyora-hero");

// Paste your official links here. Empty ones show as inactive icons.
export const social = { instagram: "", facebook: "", pinterest: "", youtube: "", whatsapp: "" };
