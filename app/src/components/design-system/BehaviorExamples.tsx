import { useContext } from 'react';
import { Check, Star } from '@phosphor-icons/react';
import type { RecipeV2 } from '../../data/catalog';
import { planFrameworkIds } from '../../data/resource-plan-state';
import { useStoredDraft } from '../../hooks/useStoredDraft';
import { SceneArtwork, type GlassBackground } from '../materials/glass/SceneArtwork';
import { SystemContext, Surface } from './SystemEffects';
import { SystemButton, SystemCheckbox } from './SystemPrimitives';
import { MediaSequence } from './MediaSequence';
import { AnchoredLayer } from './AnchoredLayer';

const studies: { id: GlassBackground; label: string; group: string }[] = [
  { id: 'contours', label: '曲面', group: '形态' },
  { id: 'typography', label: '网格', group: '结构' },
  { id: 'spectrum', label: '光谱', group: '形态' },
];

export default function BehaviorExamples({ recipe }: { recipe: RecipeV2 }) {
  const context = useContext(SystemContext)!;
  const ids = planFrameworkIds(recipe.resourcePlan);
  const [draft, setDraft] = useStoredDraft('sessionStorage', 'prescription-behavior-examples', {
    current: 'contours',
    favorites: [] as string[],
    groups: ['形态', '结构'],
  });
  const filtered = studies.filter((study) => draft.groups.includes(study.group));
  return (
    <>
      {ids.includes('anchored-panel') && (
        <Surface>
          <section>
            <h2>锚点浮层</h2>
            <AnchoredLayer label="筛选作品">
              {(close) => (
                <div className="ds-anchored-content">
                  {['形态', '结构'].map((group) => (
                    <SystemCheckbox
                      key={group}
                      label={group}
                      checked={draft.groups.includes(group)}
                      onChange={(checked) =>
                        setDraft((current) => ({
                          ...current,
                          groups: checked
                            ? [...current.groups, group]
                            : current.groups.filter((value) => value !== group),
                        }))
                      }
                    />
                  ))}
                  <SystemButton variant="quiet" onAction={close} success="已关闭">
                    <Check />
                    完成
                  </SystemButton>
                </div>
              )}
            </AnchoredLayer>
            <div className="ds-filtered-studies">
              {filtered.length ? (
                filtered.map((study) => <span key={study.id}>{study.label}</span>)
              ) : (
                <span>暂无作品</span>
              )}
            </div>
          </section>
        </Surface>
      )}
      {ids.includes('media-sequence') && (
        <Surface className="ds-media-example">
          <section>
            <h2>媒体序列</h2>
            <MediaSequence
              label="视觉研究"
              value={draft.current}
              onChange={(current) => setDraft((draft) => ({ ...draft, current }))}
              reduced={context.spec.rules.motion.reduced}
              items={filtered.map((study) => ({
                id: study.id,
                label: study.label,
                content: (
                  <article className="ds-study-slide">
                    <div>
                      <SceneArtwork width={800} height={400} background={study.id} labels={false} />
                    </div>
                    <footer>
                      <h3>{study.label}</h3>
                      <SystemButton
                        variant="quiet"
                        onAction={() =>
                          setDraft((current) => ({
                            ...current,
                            favorites: current.favorites.includes(study.id)
                              ? current.favorites.filter((id) => id !== study.id)
                              : [...current.favorites, study.id],
                          }))
                        }
                        success={draft.favorites.includes(study.id) ? '已取消' : '已收藏'}
                      >
                        <Star weight={draft.favorites.includes(study.id) ? 'fill' : 'regular'} />
                        {draft.favorites.includes(study.id) ? '已收藏' : '收藏'}
                      </SystemButton>
                    </footer>
                  </article>
                ),
              }))}
            />
          </section>
        </Surface>
      )}
    </>
  );
}
