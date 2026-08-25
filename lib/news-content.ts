export function extractDescription(htmlContent: string): string {
  if (!htmlContent) {
    return '';
  }

  const withoutHeadings = htmlContent.replace(/<h[1-6][^>]*>.*?<\/h[1-6]>/g, '');
  return withoutHeadings.replace(/<[^>]+>/g, '').trim().substring(0, 150);
}

export function extractImagesFromHtml(htmlContent: string, fallbackAlt: string) {
  const imageRegex = /<img[^>]+src="([^"]+)"[^>]+alt="([^"]*)"[^>]*>/g;
  const images: Array<{ url: string; alt: string }> = [];
  let match: RegExpExecArray | null;

  while ((match = imageRegex.exec(htmlContent)) !== null) {
    const url = match[1];
    const alt = match[2] || fallbackAlt;

    if (url) {
      images.push({ url, alt });
    }
  }

  return images;
}
