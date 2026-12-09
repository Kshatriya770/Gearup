/**
 * The GearUp frame (logo + "Nationwide delivery / Apply now for finance" bar) is no longer burned into
 * photos. Photos uploaded with "Add GearUp frame" ticked are saved clean with this marker in the file
 * name, and the site lays the frame over them only on the listing card and the big gallery picture.
 * Thumbnails and the full-screen viewer show the clean photo. Older photos have the frame burned in.
 */
export const FRAME_SRC = '/assets/brand/photo-frame.png';
export const FRAME_MARK = '-gframe';

export const hasLiveFrame = (url: string | null | undefined) => !!url && url.includes(FRAME_MARK);
