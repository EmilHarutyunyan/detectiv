import Card from '@/components/Card';
import PageNav from '@/components/PageNav';
import { text } from '@/content';
import { requireStage } from '@/lib/session';

export default async function Key() {
  const { stage } = await requireStage(4);
  return (
    <Card>
      <h1>{text.key.title}</h1>
      {text.key.body.map((p) => <p className="large" key={p}>{p}</p>)}
      <PageNav page={4} stage={stage} />
    </Card>
  );
}
