import Card from '@/components/Card';
import NextButton from '@/components/NextButton';
import PageNav from '@/components/PageNav';
import { VIDEO_ID, text } from '@/content';
import { requireStage } from '@/lib/session';

export default async function Film() {
  const { stage } = await requireStage(2);
  const t = text.film;
  return (
    <Card wide>
      <h1>{t.title}</h1>
      <div className="video">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${VIDEO_ID}?rel=0&playsinline=1`}
          title={t.title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
      <p>{t.body}</p>
      <div className="row">
        <NextButton>{t.next}</NextButton>
        <a className="link" href={`https://www.youtube.com/watch?v=${VIDEO_ID}`} target="_blank" rel="noreferrer">{t.fallback}</a>
      </div>
      <PageNav page={2} stage={stage} />
    </Card>
  );
}
