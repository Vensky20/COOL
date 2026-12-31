import { createPost } from "@/app/actions/posts";
import { getViewer } from "@/lib/auth";
import { postCategories } from "@/lib/mock-data";
import { ActionForm } from "./ActionForm";
import { Avatar } from "./Avatar";

export async function PostComposer({ challenge = false, collab = false }: { challenge?: boolean; collab?: boolean }) {
  const viewer = await getViewer();
  if (!viewer) return null;
  return (
    <section className="card composer" aria-labelledby="composer-title">
      <div className="composer-head">
        <Avatar name={viewer.displayName} url={viewer.avatarUrl} />
        <h2 id="composer-title">Partager quelque chose, {viewer.displayName.split(" ")[0]} ?</h2>
      </div>
      <ActionForm action={createPost} submitLabel="Publier" resetOnSuccess>
        <div className="form-group">
          <label htmlFor="c-title">Titre</label>
          <input id="c-title" name="title" type="text" maxLength={120} required placeholder="Ex. Mon nouveau projet de logo" />
        </div>
        <div className="form-group">
          <label htmlFor="c-body">Description (facultatif)</label>
          <textarea id="c-body" name="body" rows={3} maxLength={2000} placeholder="Raconte ton projet, ce que tu cherches…" />
        </div>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="c-cat">Catégorie</label>
            <select id="c-cat" name="category" defaultValue="Autre">
              {postCategories.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="c-img">Image (JPG, PNG, WebP — 5 Mo max)</label>
            <input id="c-img" name="image" data-max-mb="5" type="file" accept="image/jpeg,image/png,image/webp" />
          </div>
        </div>
        <div className="checks">
          <label><input type="checkbox" name="collab" defaultChecked={collab} /> Je cherche un collaborateur</label>
          <label><input type="checkbox" name="challenge" defaultChecked={challenge} /> Participation au défi de la semaine</label>
        </div>
      </ActionForm>
    </section>
  );
}
