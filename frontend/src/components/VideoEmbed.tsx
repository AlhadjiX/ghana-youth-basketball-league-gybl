interface VideoEmbedProps {
  url: string;
  title?: string;
  className?: string;
}

export default function VideoEmbed({ url, title = 'Video', className = '' }: VideoEmbedProps) {
  const getEmbedUrl = (url: string): string | null => {
    // YouTube
    const youtubeRegex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
    const youtubeMatch = url.match(youtubeRegex);
    if (youtubeMatch) {
      return `https://www.youtube.com/embed/${youtubeMatch[1]}`;
    }

    // Twitter/X
    if (url.includes('twitter.com') || url.includes('x.com')) {
      return url;
    }

    // Instagram
    if (url.includes('instagram.com')) {
      return url;
    }

    return null;
  };

  const embedUrl = getEmbedUrl(url);

  if (!embedUrl) {
    return (
      <div className={`bg-muted rounded-lg p-8 text-center ${className}`}>
        <p className="text-muted-foreground">Unable to embed video. Invalid URL format.</p>
        <a href={url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline mt-2 block">
          View video
        </a>
      </div>
    );
  }

  // For Twitter/Instagram, show link (embedding requires additional setup)
  if (url.includes('twitter.com') || url.includes('x.com') || url.includes('instagram.com')) {
    return (
      <div
        className={`relative rounded-lg overflow-hidden ${className}`}
        style={{
          backgroundImage: 'url(/assets/generated/highlight-bg.dim_800x450.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-white text-black px-6 py-3 rounded-full font-semibold hover:bg-gray-100 transition-colors"
          >
            Watch on {url.includes('instagram') ? 'Instagram' : 'X'}
          </a>
        </div>
      </div>
    );
  }

  // YouTube embed
  return (
    <div className={`relative rounded-lg overflow-hidden ${className}`} style={{ paddingBottom: '56.25%' }}>
      <iframe
        src={embedUrl}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        className="absolute inset-0 w-full h-full"
      />
    </div>
  );
}
