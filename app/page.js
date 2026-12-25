import Card from '@/components/Card';
import PageNav from '@/components/PageNav';
import PasswordForm from '@/components/PasswordForm';
import { MAP_URL, text } from '@/content';
import { ROUTES, getSession } from '@/lib/session';

export default async function Start() {
  const { stage } = await getSession();
  const t = text.start;
  return (
    <Card>
      <h1>{t.title}</h1>
      {t.body.map((p) => <p key={p}>{p}</p>)}
      <a className="button quiet" href={MAP_URL} target="_blank" rel="noreferrer">{t.map}</a>
      <PasswordForm />
      {stage > 1 && <a className="link" href={ROUTES[stage]}>{t.resume}</a>}
      <PageNav page={1} stage={stage} />
    </Card>
  );
}
