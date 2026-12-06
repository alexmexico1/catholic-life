import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Linking, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { apiRequest } from '../lib/catholic-api';

const C = { burgundy: '#641D32', cream: '#FAF7F2', gold: '#C49A58', dark: '#28151D', muted: '#82757A', white: '#FFFFFF', border: '#E9DFDA', soft: '#F5EEE9', green: '#386B50' };
const categories = [
  { key: 'all', label: 'All' }, { key: 'faith', label: 'Faith sharing' }, { key: 'evangelism', label: 'Evangelism' },
  { key: 'prayer', label: 'Prayer' }, { key: 'mass', label: 'Mass' }, { key: 'question', label: 'Questions' }, { key: 'general', label: 'General' },
];
type Post = { id: number; category: string; body: string; created_at: string; full_name?: string; comment_count: number; reaction_count: number; reacted_by_me: boolean };
type Group = { id: number; name: string; description: string; category: string; country?: string; parish?: string; visibility: string; creator_name?: string; member_count: number };
type Comment = { id: number; parent_id?: number | null; body: string; created_at: string; full_name?: string };
type Tab = 'feed' | 'groups' | 'directory';

const organisations = [
  { name: 'Catholic Secretariat of Nigeria', region: 'Nigeria', category: 'Church leadership', description: 'Official information from the Catholic Bishops’ Conference of Nigeria and its national secretariat.', url: 'https://www.catholicsecretariatng.org/' },
  { name: 'Catholic Bishops’ Conference of Nigeria', region: 'Nigeria', category: 'Church leadership', description: 'Learn about the bishops, dioceses and national Catholic Church activities in Nigeria.', url: 'https://www.catholicsecretariatng.org/cbcn' },
  { name: 'Caritas Nigeria', region: 'Nigeria', category: 'Service and outreach', description: 'Catholic humanitarian, health, education and community development programmes.', url: 'https://caritasnigeria.org/' },
  { name: 'Caritas Internationalis', region: 'Worldwide', category: 'Service and outreach', description: 'A global confederation of Catholic humanitarian organisations serving communities around the world.', url: 'https://www.caritas.org/' },
  { name: 'Vatican News', region: 'Worldwide', category: 'News and formation', description: 'News and official updates from the Holy See, the Pope and the universal Church.', url: 'https://www.vaticannews.va/en.html' },
  { name: 'The Holy See', region: 'Worldwide', category: 'Prayer and formation', description: 'Official Vatican documents, Church teaching, papal messages and resources.', url: 'https://www.vatican.va/content/vatican/en.html' },
];

function messageOf(error: unknown) { return error instanceof Error ? error.message : 'Something went wrong. Please try again.'; }
function dateLabel(value: string) { const date = new Date(value); return Number.isNaN(date.getTime()) ? '' : date.toLocaleString(); }

export default function CommunityScreen() {
  const [tab, setTab] = useState<Tab>('feed');
  const [posts, setPosts] = useState<Post[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [category, setCategory] = useState('all');
  const [postBody, setPostBody] = useState('');
  const [postCategory, setPostCategory] = useState('general');
  const [groupName, setGroupName] = useState('');
  const [groupDescription, setGroupDescription] = useState('');
  const [groupCategory, setGroupCategory] = useState('general');
  const [groupCountry, setGroupCountry] = useState('');
  const [groupParish, setGroupParish] = useState('');
  const [groupVisibility, setGroupVisibility] = useState('public');
  const [showGroupForm, setShowGroupForm] = useState(false);
  const [commentsFor, setCommentsFor] = useState<number | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentDraft, setCommentDraft] = useState('');
  const [replyTo, setReplyTo] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState('');
  const [directoryQuery, setDirectoryQuery] = useState('');
  const [directoryRegion, setDirectoryRegion] = useState('All');

  const loadFeed = useCallback(async () => {
    setLoading(true); setError('');
    try { const result = await apiRequest<{ posts: Post[] }>(`/api/community/posts?category=${category}`); setPosts(result.posts || []); }
    catch (e) { setError(messageOf(e)); }
    finally { setLoading(false); }
  }, [category]);
  const loadGroups = useCallback(async () => {
    setLoading(true); setError('');
    try { const result = await apiRequest<{ groups: Group[] }>('/api/community/groups'); setGroups(result.groups || []); }
    catch (e) { setError(messageOf(e)); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { if (tab === 'feed') loadFeed(); if (tab === 'groups') loadGroups(); }, [tab, loadFeed, loadGroups]);

  const publishPost = async () => {
    if (!postBody.trim()) { Alert.alert('Write a post', 'Enter a message before publishing.'); return; }
    setPosting(true);
    try { await apiRequest('/api/community/posts', { method: 'POST', body: JSON.stringify({ body: postBody.trim(), category: postCategory }) }); setPostBody(''); await loadFeed(); }
    catch (e) { Alert.alert('Could not publish', messageOf(e)); }
    finally { setPosting(false); }
  };
  const react = async (post: Post, reaction: 'like' | 'pray' | 'amen') => {
    try {
      if (post.reacted_by_me) await apiRequest(`/api/community/posts/${post.id}/react`, { method: 'DELETE' });
      else await apiRequest(`/api/community/posts/${post.id}/react`, { method: 'POST', body: JSON.stringify({ reaction }) });
      await loadFeed();
    } catch (e) { Alert.alert('Reaction not saved', messageOf(e)); }
  };
  const openComments = async (postId: number) => {
    if (commentsFor === postId) { setCommentsFor(null); setComments([]); return; }
    setCommentsFor(postId); setReplyTo(null);
    try { const result = await apiRequest<{ comments: Comment[] }>(`/api/community/posts/${postId}/comments`); setComments(result.comments || []); }
    catch (e) { Alert.alert('Could not load comments', messageOf(e)); }
  };
  const sendComment = async () => {
    if (!commentsFor || !commentDraft.trim()) return;
    try {
      await apiRequest(`/api/community/posts/${commentsFor}/comments`, { method: 'POST', body: JSON.stringify({ body: commentDraft.trim(), parent_id: replyTo }) });
      setCommentDraft(''); setReplyTo(null);
      const result = await apiRequest<{ comments: Comment[] }>(`/api/community/posts/${commentsFor}/comments`); setComments(result.comments || []); await loadFeed();
    } catch (e) { Alert.alert('Could not add comment', messageOf(e)); }
  };
  const createGroup = async () => {
    if (groupName.trim().length < 3) { Alert.alert('Group name required', 'Enter at least 3 characters.'); return; }
    try {
      const result = await apiRequest<{ message?: string }>('/api/community/groups', { method: 'POST', body: JSON.stringify({ name: groupName.trim(), description: groupDescription.trim(), category: groupCategory, country: groupCountry.trim(), parish: groupParish.trim(), visibility: groupVisibility }) });
      Alert.alert('Group submitted', result.message || 'Your group has been submitted for review.');
      setGroupName(''); setGroupDescription(''); setGroupCountry(''); setGroupParish(''); setShowGroupForm(false); await loadGroups();
    } catch (e) { Alert.alert('Could not create group', messageOf(e)); }
  };
  const joinGroup = async (group: Group) => {
    try { const result = await apiRequest<{ joined: boolean; request_pending: boolean }>(`/api/community/groups/${group.id}/join`, { method: 'POST' }); Alert.alert(result.joined ? 'Joined group' : 'Request submitted', result.request_pending ? 'Your request is waiting for group approval.' : 'You have joined this group.'); await loadGroups(); }
    catch (e) { Alert.alert('Could not join group', messageOf(e)); }
  };
  const filteredDirectory = useMemo(() => organisations.filter(item => (directoryRegion === 'All' || item.region === directoryRegion) && `${item.name} ${item.region} ${item.category} ${item.description}`.toLowerCase().includes(directoryQuery.trim().toLowerCase())), [directoryQuery, directoryRegion]);

  return <ScrollView style={s.screen} contentContainerStyle={s.container} keyboardShouldPersistTaps="handled">
    <Text style={s.eyebrow}>CATHOLIC LIFE</Text>
    <Text style={s.heading}>Catholic Community</Text>
    <Text style={s.subtitle}>Share your faith, pray with others and connect with Catholic communities.</Text>
    <View style={s.hero}><Text style={s.cross}>✝</Text><Text style={s.heroTitle}>Faith brings us together</Text><Text style={s.heroText}>A space for faith sharing, prayer, evangelism and fellowship.</Text></View>
    <View style={s.tabs}>
      {([{ key: 'feed', label: 'Community Feed' }, { key: 'groups', label: 'Groups' }, { key: 'directory', label: 'Organisations' }] as {key: Tab; label: string}[]).map(item => <TouchableOpacity key={item.key} onPress={() => { setTab(item.key); setError(''); }} style={[s.tab, tab === item.key && s.tabActive]}><Text style={[s.tabText, tab === item.key && s.tabTextActive]}>{item.label}</Text></TouchableOpacity>)}
    </View>
    {error ? <View style={s.error}><Text style={s.errorText}>{error}</Text><TouchableOpacity onPress={() => tab === 'groups' ? loadGroups() : loadFeed()}><Text style={s.retry}>Retry</Text></TouchableOpacity></View> : null}

    {tab === 'feed' ? <>
      <View style={s.composer}>
        <Text style={s.sectionTitle}>SHARE WITH THE COMMUNITY</Text>
        <TextInput value={postBody} onChangeText={setPostBody} placeholder="Share a reflection, prayer request, question or experience..." placeholderTextColor="#A99DA0" multiline style={s.postInput} maxLength={5000} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.chips}>{categories.filter(x => x.key !== 'all').map(item => <TouchableOpacity key={item.key} onPress={() => setPostCategory(item.key)} style={[s.chip, postCategory === item.key && s.chipActive]}><Text style={[s.chipText, postCategory === item.key && s.chipTextActive]}>{item.label}</Text></TouchableOpacity>)}</ScrollView>
        <TouchableOpacity disabled={posting} onPress={publishPost} style={[s.primaryButton, posting && s.disabled]}><Text style={s.primaryButtonText}>{posting ? 'PUBLISHING...' : 'PUBLISH POST'}</Text></TouchableOpacity>
      </View>
      <Text style={s.sectionTitle}>COMMUNITY DISCUSSIONS</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.chips}>{categories.map(item => <TouchableOpacity key={item.key} onPress={() => setCategory(item.key)} style={[s.chip, category === item.key && s.chipActive]}><Text style={[s.chipText, category === item.key && s.chipTextActive]}>{item.label}</Text></TouchableOpacity>)}</ScrollView>
      {loading ? <ActivityIndicator color={C.burgundy} style={{ margin: 24 }} /> : posts.length === 0 ? <Text style={s.empty}>No posts in this category yet. Start the conversation with a post above.</Text> : posts.map(post => <View key={post.id} style={s.card}>
        <View style={s.postHeader}><View style={s.avatar}><Text style={s.avatarText}>{(post.full_name || 'C').trim().charAt(0).toUpperCase()}</Text></View><View style={{ flex: 1 }}><Text style={s.author}>{post.full_name || 'Catholic Life member'}</Text><Text style={s.meta}>{categories.find(x => x.key === post.category)?.label || 'Community'} · {dateLabel(post.created_at)}</Text></View></View>
        <Text style={s.postBody}>{post.body}</Text>
        <View style={s.actions}><TouchableOpacity onPress={() => react(post, 'like')}><Text style={s.actionText}>{post.reacted_by_me ? 'Liked' : 'Like'} · {post.reaction_count || 0}</Text></TouchableOpacity><TouchableOpacity onPress={() => react(post, 'pray')}><Text style={s.actionText}>Pray</Text></TouchableOpacity><TouchableOpacity onPress={() => react(post, 'amen')}><Text style={s.actionText}>Amen</Text></TouchableOpacity><TouchableOpacity onPress={() => openComments(post.id)}><Text style={s.actionText}>Comments · {post.comment_count || 0}</Text></TouchableOpacity></View>
        {commentsFor === post.id ? <View style={s.commentBox}><Text style={s.sectionTitle}>COMMENTS</Text>{comments.filter(c => !c.parent_id).map(comment => <View key={comment.id} style={s.comment}><Text style={s.commentAuthor}>{comment.full_name || 'Member'}</Text><Text style={s.commentBody}>{comment.body}</Text><TouchableOpacity onPress={() => setReplyTo(comment.id)}><Text style={s.replyLink}>Reply</Text></TouchableOpacity>{comments.filter(reply => reply.parent_id === comment.id).map(reply => <View key={reply.id} style={s.reply}><Text style={s.commentAuthor}>{reply.full_name || 'Member'}</Text><Text style={s.commentBody}>{reply.body}</Text></View>)}</View>)}{replyTo ? <Text style={s.meta}>Replying to a comment. <Text onPress={() => setReplyTo(null)} style={s.replyLink}>Cancel</Text></Text> : null}<TextInput value={commentDraft} onChangeText={setCommentDraft} placeholder={replyTo ? 'Write a reply...' : 'Write a comment...'} placeholderTextColor="#A99DA0" style={s.commentInput} /><TouchableOpacity onPress={sendComment} style={s.smallButton}><Text style={s.smallButtonText}>{replyTo ? 'SEND REPLY' : 'ADD COMMENT'}</Text></TouchableOpacity></View> : null}
      </View>)}
      <TouchableOpacity onPress={loadFeed} style={s.refresh}><Text style={s.refreshText}>REFRESH FEED</Text></TouchableOpacity>
    </> : null}

    {tab === 'groups' ? <>
      <View style={s.rowBetween}><Text style={s.sectionTitle}>CATHOLIC GROUPS</Text><TouchableOpacity onPress={() => setShowGroupForm(v => !v)} style={s.smallButton}><Text style={s.smallButtonText}>{showGroupForm ? 'CLOSE' : 'CREATE GROUP'}</Text></TouchableOpacity></View>
      {showGroupForm ? <View style={s.composer}><Text style={s.formTitle}>Create a community group</Text><Text style={s.formNote}>New groups are reviewed by Catholic Life before they appear in the public directory.</Text><TextInput value={groupName} onChangeText={setGroupName} placeholder="Group name" placeholderTextColor="#A99DA0" style={s.field} maxLength={100} /><TextInput value={groupDescription} onChangeText={setGroupDescription} placeholder="What is this group about?" placeholderTextColor="#A99DA0" multiline style={[s.field, { minHeight: 76 }]} maxLength={1000} /><TextInput value={groupCountry} onChangeText={setGroupCountry} placeholder="Country (optional)" placeholderTextColor="#A99DA0" style={s.field} /><TextInput value={groupParish} onChangeText={setGroupParish} placeholder="Parish or diocese (optional)" placeholderTextColor="#A99DA0" style={s.field} /><Text style={s.meta}>Group visibility</Text><View style={s.chips}>{['public', 'private'].map(v => <TouchableOpacity key={v} onPress={() => setGroupVisibility(v)} style={[s.chip, groupVisibility === v && s.chipActive]}><Text style={[s.chipText, groupVisibility === v && s.chipTextActive]}>{v === 'public' ? 'Public' : 'Private'}</Text></TouchableOpacity>)}</View><TouchableOpacity onPress={createGroup} style={s.primaryButton}><Text style={s.primaryButtonText}>SUBMIT GROUP FOR REVIEW</Text></TouchableOpacity></View> : null}
      {loading ? <ActivityIndicator color={C.burgundy} style={{ margin: 24 }} /> : groups.length === 0 ? <Text style={s.empty}>No approved groups are available yet. You can submit a group for review.</Text> : groups.map(group => <View key={group.id} style={s.card}><View style={s.postHeader}><View style={s.groupMark}><Text style={s.groupMarkText}>✝</Text></View><View style={{ flex: 1 }}><Text style={s.author}>{group.name}</Text><Text style={s.meta}>{group.category || 'Catholic group'} · {group.visibility}</Text></View></View><Text style={s.postBody}>{group.description || 'A Catholic Life community group.'}</Text><Text style={s.meta}>{[group.parish, group.country].filter(Boolean).join(' · ') || 'Open Catholic community'} · {group.member_count} members</Text><TouchableOpacity onPress={() => joinGroup(group)} style={s.primaryButton}><Text style={s.primaryButtonText}>{group.visibility === 'private' ? 'REQUEST TO JOIN' : 'JOIN GROUP'}</Text></TouchableOpacity></View>)}
      <TouchableOpacity onPress={loadGroups} style={s.refresh}><Text style={s.refreshText}>REFRESH GROUPS</Text></TouchableOpacity>
    </> : null}

    {tab === 'directory' ? <>
      <Text style={s.sectionTitle}>CATHOLIC ORGANISATIONS AND RESOURCES</Text>
      <TextInput value={directoryQuery} onChangeText={setDirectoryQuery} placeholder="Search organisations or topics" placeholderTextColor="#A99DA0" style={s.field} />
      <View style={s.chips}>{['All', 'Nigeria', 'Worldwide'].map(item => <TouchableOpacity key={item} onPress={() => setDirectoryRegion(item)} style={[s.chip, directoryRegion === item && s.chipActive]}><Text style={[s.chipText, directoryRegion === item && s.chipTextActive]}>{item}</Text></TouchableOpacity>)}</View>
      {filteredDirectory.map(item => <View key={item.name} style={s.card}><Text style={s.author}>{item.name}</Text><Text style={s.meta}>{item.region} · {item.category}</Text><Text style={s.description}>{item.description}</Text><TouchableOpacity onPress={() => Linking.openURL(item.url)} style={s.organisationLink} accessibilityRole="link" accessibilityLabel={`Visit ${item.name} official website`}>
        <Text style={s.organisationLinkText}>VISIT OFFICIAL WEBSITE ↗</Text>
        <Text style={s.url}>{item.url}</Text>
      </TouchableOpacity></View>)}
      {filteredDirectory.length === 0 ? <Text style={s.empty}>No matching organisations. Try another search.</Text> : null}
      <View style={s.note}><Text style={s.author}>About this directory</Text><Text style={s.description}>These are links to public Catholic organisations and resources. They remain separate from member discussions and in-app groups.</Text></View>
    </> : null}
    <Text style={s.footer}>Faith. Prayer. Service. Communion.</Text>
  </ScrollView>;
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.cream }, container: { paddingHorizontal: 20, paddingTop: 28, paddingBottom: 150, width: '100%', maxWidth: 900, alignSelf: 'center' },
  eyebrow: { color: C.gold, fontSize: 9, fontWeight: '900', letterSpacing: 2 }, heading: { color: C.burgundy, fontSize: 30, fontWeight: '900', marginTop: 8 }, subtitle: { color: C.muted, fontSize: 11, lineHeight: 18, marginTop: 8, marginBottom: 19 },
  hero: { backgroundColor: C.burgundy, borderRadius: 20, padding: 22, marginBottom: 18 }, cross: { color: C.gold, fontSize: 28 }, heroTitle: { color: C.white, fontSize: 18, fontWeight: '900', marginTop: 8 }, heroText: { color: '#F0DFDF', fontSize: 10, lineHeight: 17, marginTop: 7 },
  tabs: { flexDirection: 'row', backgroundColor: '#EFE7E1', padding: 4, borderRadius: 13, marginBottom: 20, gap: 4 }, tab: { flex: 1, paddingVertical: 11, borderRadius: 10, alignItems: 'center' }, tabActive: { backgroundColor: C.burgundy }, tabText: { color: C.muted, fontSize: 10, fontWeight: '800' }, tabTextActive: { color: C.white },
  composer: { backgroundColor: C.white, borderColor: C.border, borderWidth: 1, borderRadius: 16, padding: 16, marginBottom: 20 }, sectionTitle: { color: C.gold, fontSize: 9, fontWeight: '900', letterSpacing: 1.3, marginBottom: 11 }, postInput: { color: C.dark, minHeight: 92, textAlignVertical: 'top', fontSize: 12, lineHeight: 19, paddingVertical: 10 }, chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginVertical: 10 }, chip: { borderWidth: 1, borderColor: C.border, borderRadius: 18, paddingHorizontal: 11, paddingVertical: 7 }, chipActive: { backgroundColor: C.burgundy, borderColor: C.burgundy }, chipText: { color: C.muted, fontSize: 9, fontWeight: '800' }, chipTextActive: { color: C.white },
  primaryButton: { alignSelf: 'flex-start', backgroundColor: C.burgundy, borderRadius: 9, paddingHorizontal: 15, paddingVertical: 11, marginTop: 10 }, primaryButtonText: { color: C.white, fontSize: 9, fontWeight: '900', letterSpacing: 0.7 }, disabled: { opacity: 0.6 }, card: { backgroundColor: C.white, borderWidth: 1, borderColor: C.border, borderRadius: 16, padding: 16, marginBottom: 12 }, postHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 }, avatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center' }, avatarText: { color: C.burgundy, fontWeight: '900' }, author: { color: C.dark, fontSize: 12, fontWeight: '900' }, meta: { color: C.muted, fontSize: 9, marginTop: 4 }, postBody: { color: C.dark, fontSize: 12, lineHeight: 19 }, actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 16, borderTopWidth: 1, borderTopColor: C.border, marginTop: 14, paddingTop: 12 }, actionText: { color: C.burgundy, fontSize: 10, fontWeight: '800' }, commentBox: { backgroundColor: C.soft, borderRadius: 12, padding: 12, marginTop: 12 }, comment: { borderBottomWidth: 1, borderBottomColor: C.border, paddingVertical: 9 }, commentAuthor: { color: C.dark, fontSize: 10, fontWeight: '900' }, commentBody: { color: C.dark, fontSize: 11, lineHeight: 17, marginTop: 4 }, replyLink: { color: C.burgundy, fontSize: 9, fontWeight: '900', marginTop: 5 }, reply: { marginLeft: 15, borderLeftWidth: 2, borderLeftColor: C.gold, paddingLeft: 9, marginTop: 8 }, commentInput: { backgroundColor: C.white, borderWidth: 1, borderColor: C.border, borderRadius: 9, padding: 10, color: C.dark, fontSize: 11, marginTop: 10 }, smallButton: { backgroundColor: C.soft, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 9, alignSelf: 'flex-start' }, smallButtonText: { color: C.burgundy, fontSize: 9, fontWeight: '900' },
  empty: { color: C.muted, fontSize: 11, padding: 20, textAlign: 'center', lineHeight: 18 }, refresh: { alignSelf: 'center', padding: 12 }, refreshText: { color: C.burgundy, fontSize: 9, fontWeight: '900', letterSpacing: 1 }, rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 }, formTitle: { color: C.dark, fontSize: 14, fontWeight: '900', marginBottom: 6 }, formNote: { color: C.muted, fontSize: 10, lineHeight: 16, marginBottom: 12 }, field: { color: C.dark, backgroundColor: C.white, borderWidth: 1, borderColor: C.border, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 11, fontSize: 11, marginBottom: 9 }, groupMark: { width: 36, height: 36, borderRadius: 18, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center' }, groupMarkText: { color: C.gold, fontSize: 18 }, error: { backgroundColor: '#F9E9E8', borderRadius: 10, padding: 12, marginBottom: 15 }, errorText: { color: '#8A2E2E', fontSize: 10, lineHeight: 16 }, retry: { color: C.burgundy, fontSize: 10, fontWeight: '900', marginTop: 7 }, description: { color: C.muted, fontSize: 10, lineHeight: 17, marginTop: 7 }, organisationLink: { alignSelf: 'flex-start', marginTop: 10, paddingVertical: 5 }, organisationLinkText: { color: C.burgundy, fontSize: 9, fontWeight: '900', letterSpacing: 0.6 }, url: { color: C.muted, fontSize: 9, marginTop: 4 }, note: { backgroundColor: '#F1E9E3', borderRadius: 14, padding: 16, marginTop: 10 }, footer: { color: C.muted, textAlign: 'center', fontSize: 9, letterSpacing: 1, marginTop: 25 },
});
