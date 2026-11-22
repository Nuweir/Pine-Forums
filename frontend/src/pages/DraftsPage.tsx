import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { PlusIcon } from '../components/icons/PineIcons';

export const DraftsPage: React.FC = () => {
  const { drafts, deleteDraft, createPost } = useApp();
  const navigate = useNavigate();

  return (
    <div className="w-full max-w-[732px] mx-auto pt-5 pb-24 md:pb-12 px-4">
      <div className="flex items-center justify-between mb-1">
        <h1 className="font-serif-display text-2xl font-bold">Drafts</h1>
        <Link
          to="/submit"
          className="h-8 px-4 rounded-full text-[12px] font-semibold text-white inline-flex items-center gap-1.5"
          style={{ backgroundColor: 'var(--accent-primary)' }}
        >
          <PlusIcon size={13} />
          <span>New Post</span>
        </Link>
      </div>
      <p className="text-[12px] mb-5" style={{ color: 'var(--text-secondary)' }}>
        Save up to 20 comment and 20 post drafts without media. Comment drafts are saved for 14 days.
      </p>

      {drafts.length === 0 ? (
        /* Empty drafts state */
        <div
          className="rounded-2xl border py-16 px-6 text-center"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-hairline)',
          }}
        >
          <h2 className="font-serif-display text-lg font-bold mb-1">
            Don&apos;t lose your hard work - save it as a draft
          </h2>
          <p className="text-[12px] max-w-sm mx-auto mb-5" style={{ color: 'var(--text-secondary)' }}>
            When you save a draft, it&apos;ll show up here so you can edit and submit it later.
          </p>
          <Link
            to="/submit"
            className="h-9 px-5 rounded-full text-[12px] font-semibold text-white inline-flex items-center"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            Create a Post
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {drafts.map((d) => (
            <div
              key={d.id}
              className="rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
              }}
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 text-[11px] mb-1">
                  <span className="font-bold" style={{ color: 'var(--accent-primary)' }}>
                    p/{d.communityName}
                  </span>
                  {d.flair && (
                    <span
                      className="px-2 py-0.2 rounded-full border text-[10px]"
                      style={{
                        backgroundColor: 'var(--bg-pill)',
                        borderColor: 'var(--border-hairline)',
                      }}
                    >
                      {d.flair}
                    </span>
                  )}
                  <span style={{ color: 'var(--text-secondary)' }}>• {d.updatedAt}</span>
                </div>
                <h3 className="font-serif-display text-base font-bold mb-1">{d.title}</h3>
                {d.body && (
                  <p className="text-[12px] line-clamp-2" style={{ color: 'var(--text-secondary)' }}>
                    {d.body}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={async () => {
                    const post = await createPost({
                      communityName: d.communityName,
                      title: d.title,
                      body: d.body,
                      flair: d.flair,
                      postType: d.postType,
                    });
                    await deleteDraft(d.id);
                    if (post) {
                      navigate(`/p/${post.communityName}/comments/${post.id}`);
                    }
                  }}
                  className="h-8 px-3.5 rounded-full text-[11px] font-semibold text-white cursor-pointer"
                  style={{ backgroundColor: 'var(--accent-primary)' }}
                >
                  Publish
                </button>
                <button
                  type="button"
                  onClick={() => deleteDraft(d.id)}
                  className="h-8 px-3 rounded-full border text-[11px] font-medium cursor-pointer"
                  style={{
                    backgroundColor: 'var(--bg-pill)',
                    borderColor: 'var(--border-hairline)',
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
