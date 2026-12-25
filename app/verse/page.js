import Card from '@/components/Card';
import PageNav from '@/components/PageNav';
import Poem from '@/components/Poem';
import Upload from '@/components/Upload';
import { text } from '@/content';
import { requireStage } from '@/lib/session';

export default async function Verse() {
  const { stage } = await requireStage(3);
  return (
    <Card>
      <h1>{text.verse.title}</h1>
      <Poem />
      <p>{text.verse.task}</p>
      <Upload solved={stage >= 4} />
      <PageNav page={3} stage={stage} />
    </Card>
  );
}
