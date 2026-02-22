import { useSelector, useDispatch } from 'react-redux';
import { fetchBlogs } from '../store/slices/blogSlice';

const useBlogs = () => {
  const dispatch = useDispatch();
  const { blogs, loading, error, total, pages, page } = useSelector((state) => state.blog);

  const loadBlogs = (params) => dispatch(fetchBlogs(params));

  return { blogs, loading, error, total, pages, page, loadBlogs };
};

export default useBlogs;
