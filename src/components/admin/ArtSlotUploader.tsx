import { Image as ImageIcon } from 'lucide-react';
import { DEFAULT_ART_TRANSFORMS, type CharacterArtTransforms } from '../../utils/adminStorage';
import { DraggableArtSlot } from './DraggableArtSlot';

export const ArtSlotUploader = ({
  cardUrl,
  iconUrl,
  splashUrl,
  transforms,
  onChangeCard,
  onChangeIcon,
  onChangeSplash,
  onChangeTransforms,
}: {
  cardUrl: string;
  iconUrl: string;
  splashUrl: string;
  transforms: CharacterArtTransforms;
  onChangeCard: (url: string) => void;
  onChangeIcon: (url: string) => void;
  onChangeSplash: (url: string) => void;
  onChangeTransforms: (next: CharacterArtTransforms) => void;
}) => {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-accent-light">
        <ImageIcon size={15} />
        <span>
          3 формата графики персонажа + перемещение ракурса (зажми мышкой или крути ползунки)
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <DraggableArtSlot
          title="1. Большая карточка (3:4.5)"
          subtitle="Для каталога /characters"
          badgeColor="text-white"
          aspectClass="w-32 h-48"
          imageUrl={cardUrl}
          pos={transforms.card}
          onChangeUrl={onChangeCard}
          onChangePos={(card) => onChangeTransforms({ ...transforms, card })}
          onResetPos={() =>
            onChangeTransforms({
              ...transforms,
              card: { ...DEFAULT_ART_TRANSFORMS.card },
            })
          }
          maxW={720}
          maxH={1080}
        />

        <DraggableArtSlot
          title="2. Маленькая иконка (1:1)"
          subtitle="Для Меты /meta, круток и отрядов"
          badgeColor="text-amber-300"
          aspectClass="w-32 h-32 aspect-square"
          imageUrl={iconUrl}
          fallbackUrl={cardUrl}
          pos={transforms.icon}
          onChangeUrl={onChangeIcon}
          onChangePos={(icon) => onChangeTransforms({ ...transforms, icon })}
          onResetPos={() =>
            onChangeTransforms({
              ...transforms,
              icon: { ...DEFAULT_ART_TRANSFORMS.icon },
            })
          }
          maxW={360}
          maxH={360}
        />

        <DraggableArtSlot
          title="3. Горизонтальный арт (16:9)"
          subtitle="Баннер внутри /characters/:id"
          badgeColor="text-cyan-300"
          aspectClass="w-full h-36"
          imageUrl={splashUrl}
          fallbackUrl={cardUrl}
          pos={transforms.splash}
          onChangeUrl={onChangeSplash}
          onChangePos={(splash) =>
            onChangeTransforms({ ...transforms, splash })
          }
          onResetPos={() =>
            onChangeTransforms({
              ...transforms,
              splash: { ...DEFAULT_ART_TRANSFORMS.splash },
            })
          }
          maxW={1400}
          maxH={780}
        />
      </div>
    </div>
  );
};
