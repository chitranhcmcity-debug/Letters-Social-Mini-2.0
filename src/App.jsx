import {useState,useEffect} from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import NewsFeed from './components/NewsFeed';
import Footer from './components/Footer';
import {initialPosts} from './data/posts';
export default function App(){
 const [posts,setPosts]=useState(initialPosts);
 const [showFeed,setShowFeed]=useState(true);
 const [query,setQuery]=useState('');
 console.log('Render App');
 function handleLike(id){setPosts(prev=>prev.map(post=>post.id===id?{...post,likes:post.likes+1}:post));}
 useEffect(()=>{document.title=`Letters Social - ${posts.length} bài viết`;},[posts.length]);
 const visiblePosts=posts.filter(p=>`${p.author} ${p.content}`.toLocaleLowerCase('vi').includes(query.trim().toLocaleLowerCase('vi')));
 return <div className="shell"><Sidebar/><main className="page"><Header query={query} onSearch={setQuery}/><button className="btn btn-primary mt-3" onClick={()=>setShowFeed(prev=>!prev)}>{showFeed?'Ẩn bảng tin':'Hiện bảng tin'}</button>{showFeed&&<NewsFeed posts={visiblePosts} onLike={handleLike}/>}<Footer/></main></div>;
}
