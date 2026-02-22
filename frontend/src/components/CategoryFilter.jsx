import { useSelector } from 'react-redux';

const CategoryFilter = ({ selectedCategory, onCategoryChange }) => {
  const { categories } = useSelector((state) => state.category);

  return (
    <div className="flex flex-wrap gap-2">
      <button
        onClick={() => onCategoryChange('')}
        className={`badge px-3 py-1.5 text-sm border transition-colors ${
          !selectedCategory
            ? 'bg-primary-600 text-white border-primary-600'
            : 'bg-white text-gray-600 border-gray-300 hover:border-primary-400 hover:text-primary-600'
        }`}
      >
        All
      </button>
      {categories.map((cat) => (
        <button
          key={cat._id}
          onClick={() => onCategoryChange(cat._id)}
          className={`badge px-3 py-1.5 text-sm border transition-colors ${
            selectedCategory === cat._id
              ? 'bg-primary-600 text-white border-primary-600'
              : 'bg-white text-gray-600 border-gray-300 hover:border-primary-400 hover:text-primary-600'
          }`}
        >
          {cat.name}
        </button>
      ))}
    </div>
  );
};

export default CategoryFilter;
