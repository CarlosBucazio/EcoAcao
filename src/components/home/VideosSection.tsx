import { useState } from 'react';
import { AppColors } from '../../context/AppSettingsContext';
import { VideoItem } from '../../types/navigation';
import { VideoCard } from './VideoCard';
import { SectionHeader } from '../shared/SectionHeader';
import { EmptyMessage } from '../shared/EmptyMessage';

type VideosSectionProps = {
  videos: VideoItem[];
  colors: AppColors;
  fontScale: number;
};

export function VideosSection({ videos, colors, fontScale }: VideosSectionProps) {
  const [showAll, setShowAll] = useState(false);
  return (
    <>
      <SectionHeader
        title="Aprenda fazendo"
        colors={colors}
        fontScale={fontScale}
        rightLabel={showAll ? 'Mostrar menos' : 'Ver tudo'}
        onPressRight={() => setShowAll((current) => !current)}
      />
      {videos.length === 0 ? (
        <EmptyMessage color={colors.muted} text="Nenhum vídeo encontrado para a busca." />
      ) : (
        (showAll ? videos : videos.slice(0, 3)).map((video) => (
          <VideoCard key={video.id} video={video} colors={colors} />
        ))
      )}
    </>
  );
}

