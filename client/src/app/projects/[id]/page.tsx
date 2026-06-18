'use client';

import { useParams } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { statusBadge } from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { formatDate, formatCurrency } from '@/lib/utils';
import api from '@/lib/api';
import { ApiResponse, Project, Suggestion, ProjectMember } from '@/types';
import { useAuthStore } from '@/store/auth';
import { useProjectRoom, useSocket } from '@/hooks/useSocket';
import { Send, UserPlus, Shield } from 'lucide-react';

interface ProjectDetailData {
  project: Project;
  members: ProjectMember[];
}

export default function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuthStore();
  const qc = useQueryClient();
  const socket = useSocket();
  useProjectRoom(id);

  const [suggestion, setSuggestion] = useState('');
  const [comment, setComment] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [activeSuggestion, setActiveSuggestion] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['project', id],
    queryFn: () => api.get<ApiResponse<ProjectDetailData>>(`/projects/${id}`).then((r) => r.data.data!),
  });

  const { data: suggestionsData, isLoading: suggestionsLoading } = useQuery({
    queryKey: ['suggestions', id],
    queryFn: () => api.get<ApiResponse<Suggestion[]>>(`/projects/${id}/suggestions`).then((r) => r.data.data ?? []),
  });

  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  useEffect(() => { if (suggestionsData) setSuggestions(suggestionsData); }, [suggestionsData]);

  useEffect(() => {
    if (!socket) return;
    socket.on('suggestion:new', (s: Suggestion) => setSuggestions((prev) => [s, ...prev]));
    socket.on('suggestion:updated', (s: Suggestion) => setSuggestions((prev) => prev.map((p) => p._id === s._id ? s : p)));
    return () => { socket.off('suggestion:new'); socket.off('suggestion:updated'); };
  }, [socket]);

  const submitSuggestion = useMutation({
    mutationFn: () => api.post(`/projects/${id}/suggestions`, { content: suggestion }),
    onSuccess: () => setSuggestion(''),
  });

  const reviewSuggestion = useMutation({
    mutationFn: ({ suggestionId, status }: { suggestionId: string; status: string }) =>
      api.patch(`/projects/${id}/suggestions/${suggestionId}/review`, { status }),
  });

  const addComment = useMutation({
    mutationFn: (suggestionId: string) =>
      api.post(`/projects/${id}/suggestions/${suggestionId}/comments`, { text: comment }),
    onSuccess: () => { setComment(''); qc.invalidateQueries({ queryKey: ['suggestions', id] }); },
  });

  const invite = useMutation({
    mutationFn: () => api.post(`/projects/${id}/invite`, { emailOrUsername: inviteEmail }),
    onSuccess: () => setInviteEmail(''),
  });

  const signNDA = useMutation({
    mutationFn: () => api.post(`/projects/${id}/nda`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['project', id] }),
  });

  const project = data?.project;

  if (isLoading) return <DashboardLayout><div className="text-center py-20 text-gray-500">Loading…</div></DashboardLayout>;
  if (!project) return <DashboardLayout><div className="text-center py-20 text-gray-500">Project not found.</div></DashboardLayout>;

  const isOwner = user?.id === (typeof project.owner === 'object' ? project.owner.id : project.owner);
  const isWriter = user?.role === 'WRITER';

  return (
    <DashboardLayout>
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="card">
          <div className="flex items-start justify-between flex-wrap gap-3">
            <div>
              <h1 className="text-2xl font-bold">{project.title}</h1>
              <p className="text-gray-500 mt-1">{project.category} · {project.audienceType} · {project.tone}</p>
            </div>
            {statusBadge(project.status)}
          </div>
          <p className="mt-4 text-gray-700">{project.description}</p>
          <div className="mt-4 flex items-center gap-6 text-sm text-gray-500">
            <span>Deadline: {formatDate(project.deadline)}</span>
            <span>Budget: {formatCurrency(project.budget)}</span>
            <span>Confidentiality: {project.confidentiality}</span>
          </div>
        </div>

        {isOwner && (
          <div className="card">
            <h2 className="font-semibold mb-3 flex items-center gap-2"><UserPlus size={16}/> Invite Writer</h2>
            <div className="flex gap-3">
              <input className="input flex-1" placeholder="Email or username" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} />
              <Button onClick={() => invite.mutate()} loading={invite.isPending} disabled={!inviteEmail.trim()}>Invite</Button>
            </div>
            {invite.isSuccess && <p className="text-sm text-green-600 mt-2">Writer invited.</p>}
          </div>
        )}

        {isWriter && project.confidentiality === 'INVITE_ONLY' && (
          <div className="card border-yellow-200 bg-yellow-50">
            <div className="flex items-center gap-3">
              <Shield size={20} className="text-yellow-600"/>
              <div>
                <p className="font-medium text-yellow-800">NDA Required</p>
                <p className="text-sm text-yellow-700">You must accept the NDA before contributing to this project.</p>
              </div>
              <Button variant="secondary" className="ml-auto" onClick={() => signNDA.mutate()} loading={signNDA.isPending}>Accept NDA</Button>
            </div>
          </div>
        )}

        {isWriter && (
          <div className="card">
            <h2 className="font-semibold mb-3">Submit a Suggestion</h2>
            <textarea
              className="input min-h-[120px]"
              placeholder="Write your script idea or suggestion…"
              value={suggestion}
              onChange={(e) => setSuggestion(e.target.value)}
            />
            <div className="flex justify-end mt-3">
              <Button onClick={() => submitSuggestion.mutate()} loading={submitSuggestion.isPending} disabled={suggestion.trim().length < 10}>
                <Send size={14} className="mr-2"/> Submit
              </Button>
            </div>
          </div>
        )}

        <div>
          <h2 className="font-semibold text-gray-700 mb-4">Suggestions ({suggestions.length})</h2>
          {suggestionsLoading && <p className="text-gray-500 text-sm">Loading…</p>}
          {suggestions.map((s) => (
            <div key={s._id} className="card mb-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-sm">{s.author.username}</span>
                    {statusBadge(s.status)}
                  </div>
                  <p className="text-gray-700 whitespace-pre-wrap">{s.content}</p>
                </div>
                {isOwner && s.status === 'PENDING' && (
                  <div className="flex gap-2 shrink-0">
                    <Button size="sm" variant="secondary" onClick={() => reviewSuggestion.mutate({ suggestionId: s._id, status: 'APPROVED' })}>Approve</Button>
                    <Button size="sm" variant="danger" onClick={() => reviewSuggestion.mutate({ suggestionId: s._id, status: 'REJECTED' })}>Reject</Button>
                  </div>
                )}
              </div>

              {s.comments.length > 0 && (
                <div className="mt-3 pt-3 border-t space-y-2">
                  {s.comments.map((c) => (
                    <div key={c._id} className="flex gap-2 text-sm">
                      <span className="font-medium text-gray-700">{c.author.username}:</span>
                      <span className="text-gray-600">{c.text}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-3 pt-3 border-t flex gap-2">
                <input
                  className="input text-sm flex-1"
                  placeholder="Add a comment…"
                  value={activeSuggestion === s._id ? comment : ''}
                  onFocus={() => setActiveSuggestion(s._id)}
                  onChange={(e) => setComment(e.target.value)}
                />
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={activeSuggestion !== s._id || !comment.trim()}
                  loading={addComment.isPending && activeSuggestion === s._id}
                  onClick={() => addComment.mutate(s._id)}
                >
                  Post
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
