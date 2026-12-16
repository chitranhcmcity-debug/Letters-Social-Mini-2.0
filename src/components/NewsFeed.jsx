import {useEffect} from 'react';
import PostCard from './PostCard';
export default function NewsFeed({posts,onLike}){
 console.log('Render NewsFeed');
 useEffect(()=>{console.log('NewsFeed: effect setup');return ()=>console.log('NewsFeed: effect cleanup');},[]);
 return <section className="mt-4"><h2 className="h5 fw-bold mb-3">Bảng tin ({posts.length} bài viết)</h2>{posts.length===0&&<p>Không tìm thấy bài viết.</p>}<div className="row g-3">{posts.map((post,i)=><div className={i===posts.length-1&&posts.length%2===1?'col-12':'col-12 col-md-6'} key={post.id}><PostCard post={post} onLike={onLike}/></div>)}</div></section>;
}
