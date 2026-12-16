export default function PostCard({post,onLike}) {
 console.log('Render PostCard:',post.id);
 return <article className="post-card card border-0 shadow-sm h-100"><div className="card-body"><div className="d-flex align-items-center gap-3"><img className="avatar" src={post.avatar} alt=""/><div><strong>{post.author}</strong><div className="small text-secondary">{post.time} · Công khai</div></div></div><p className="my-3">{post.content}</p><img className="post-image" src={post.image} alt={'Ảnh minh họa: '+post.content}/><div className="d-flex align-items-center gap-3 mt-3"><button className="btn btn-primary btn-sm" onClick={()=>onLike(post.id)}>👍 {post.likes} Thích</button><span className="text-secondary small ms-auto">{post.likes} lượt thích</span></div></div></article>;
}
