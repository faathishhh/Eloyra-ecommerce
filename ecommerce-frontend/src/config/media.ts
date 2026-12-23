
export interface VideoMedia {
  poster: string;
  sources: string[];
}

export type SocialPlatform =
  | "instagram"
  | "facebook"
  | "pinterest"
  | "youtube"
  | "whatsapp";

export type SocialLinks = Record<SocialPlatform, string>;

// Free clips from mixkit.co (Mixkit License).
// Download them into public/videos for production.
export const clip = (id: number): VideoMedia => ({
  poster: `https://assets.mixkit.co/videos/${id}/${id}-thumb-360-0.jpg`,
  sources: [720, 360].map(
    (quality) => `https://assets.mixkit.co/videos/${id}/${id}-${quality}.mp4`,
  ),
});

// Self-hosted media (recommended for production).
// Put files in public/videos and use:
// export const local = (name: string): VideoMedia => ({
//   poster: `/videos/${name}.jpg`,
//   sources: [`/videos/${name}.mp4`],
// });

export const social: SocialLinks = {
  instagram: "",
  facebook: "",
  pinterest: "",
  youtube: "",
  whatsapp: "",
};
