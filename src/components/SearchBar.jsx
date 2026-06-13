/**
 * 全局搜索栏组件
 * 支持书名、作者、ISBN模糊搜索，带下拉联想
 */
import { Input, AutoComplete } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function SearchBar({ style }) {
  const navigate = useNavigate();
  const [options, setOptions] = useState([]);
  const [keyword, setKeyword] = useState('');

  // 搜索联想：输入时请求API获取匹配的书名和作者
  const handleSearch = useCallback(async (value) => {
    setKeyword(value);
    if (!value || value.length < 1) {
      setOptions([]);
      return;
    }
    try {
      const res = await axios.get('/api/books', {
        params: { keyword: value, pageSize: 5 },
      });
      const books = res.data?.data?.list || res.data?.list || [];
      // 构建联想下拉选项
      const opts = books.map(book => ({
        value: book.title,
        label: (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>
              <SearchOutlined style={{ marginRight: 8, color: '#999' }} />
              {book.title}
            </span>
            <span style={{ color: '#999', fontSize: 12 }}>{book.author}</span>
          </div>
        ),
        bookId: book.id,
      }));
      setOptions(opts);
    } catch {
      setOptions([]);
    }
  }, []);

  // 选中联想项或回车搜索
  const handleSelect = (value, option) => {
    if (option?.bookId) {
      navigate(`/books/${option.bookId}`);
    } else {
      navigate(`/books?keyword=${encodeURIComponent(value)}`);
    }
  };

  const handleEnter = () => {
    if (keyword.trim()) {
      navigate(`/books?keyword=${encodeURIComponent(keyword.trim())}`);
    }
  };

  return (
    <AutoComplete
      options={options}
      onSearch={handleSearch}
      onSelect={handleSelect}
      style={{ width: '100%', ...style }}
      value={keyword}
      onChange={setKeyword}
    >
      <Input.Search
        placeholder="搜索书名、作者或ISBN..."
        allowClear
        size="large"
        enterButton={<><SearchOutlined /> 搜索</>}
        onSearch={handleEnter}
        style={{ borderRadius: 24 }}
      />
    </AutoComplete>
  );
}
