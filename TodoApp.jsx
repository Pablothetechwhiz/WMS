
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './TodoApp.css';

const API_URL = 'http://localhost:5000/api/todos';

function TodoApp() {
  const [todos, setTodos] = useState([]);
  const [newTodo, setNewTodo] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchTodos();
  }, []);

  const fetchTodos = async () => {
    try {
      setLoading(true);
      const response = await axios.get(API_URL);
      setTodos(response.data);
      setError('');
    } catch (err) {
      setError('Error fetching todos: ' + err.message);
      console.error('Error fetching todos:', err);
    } finally {
      setLoading(false);
    }
  };

  const addTodo = async (e) => {
    e.preventDefault();
    if (!newTodo.trim()) return;

    try {
      setLoading(true);
      const response = await axios.post(API_URL, {
        description: newTodo,
        completed: false
      });
      setTodos([...todos, response.data]);
      setNewTodo('');
      setError('');
    } catch (err) {
      setError('Error adding todo: ' + err.message);
      console.error('Error adding todo:', err);
    } finally {
      setLoading(false);
    }
  };

  const toggleTodo = async (todo) => {
    try {
      const response = await axios.put(`${API_URL}/${todo.todo_id}`, {
        ...todo,
        completed: !todo.completed
      });
      setTodos(todos.map(t => 
        t.todo_id === todo.todo_id ? response.data : t
      ));
    } catch (err) {
      setError('Error updating todo: ' + err.message);
      console.error('Error updating todo:', err);
    }
  };

  const updateTodoDescription = async (id, newDescription) => {
    try {
      const todo = todos.find(t => t.todo_id === id);
      const response = await axios.put(`${API_URL}/${id}`, {
        ...todo,
        description: newDescription
      });
      setTodos(todos.map(t => 
        t.todo_id === id ? response.data : t
      ));
    } catch (err) {
      setError('Error updating todo: ' + err.message);
      console.error('Error updating todo:', err);
    }
  };

  const deleteTodo = async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`);
      setTodos(todos.filter(todo => todo.todo_id !== id));
    } catch (err) {
      setError('Error deleting todo: ' + err.message);
      console.error('Error deleting todo:', err);
    }
  };

  return (
    <div className="todo-container">
      <h1>Todo List</h1>
      
      {error && <div className="error-message">{error}</div>}
    
      <form onSubmit={addTodo} className="todo-form">
        <input
          type="text"
          value={newTodo}
          onChange={(e) => setNewTodo(e.target.value)}
          placeholder="Enter a new todo..."
          disabled={loading}
        />
        <button type="submit" disabled={loading}>
          {loading ? 'Adding...' : 'Add Todo'}
        </button>
      </form>

   
      {loading && todos.length === 0 ? (
        <div className="loading">Loading todos...</div>
      ) : (
        <ul className="todo-list">
          {todos.map(todo => (
            <TodoItem
              key={todo.todo_id}
              todo={todo}
              onToggle={toggleTodo}
              onUpdate={updateTodoDescription}
              onDelete={deleteTodo}
            />
          ))}
        </ul>
      )}
      
      {/* Stats */}
      <div className="todo-stats">
        <span>Total: {todos.length}</span>
        <span>Completed: {todos.filter(t => t.completed).length}</span>
        <span>Pending: {todos.filter(t => !t.completed).length}</span>
      </div>
    </div>
  );
}


function TodoItem({ todo, onToggle, onUpdate, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(todo.description);

  const handleUpdate = () => {
    if (editText.trim() && editText !== todo.description) {
      onUpdate(todo.todo_id, editText);
    }
    setIsEditing(false);
  };

  return (
    <li className={`todo-item ${todo.completed ? 'completed' : ''}`}>
      <input
        type="checkbox"
        checked={todo.completed}
        onChange={() => onToggle(todo)}
        className="todo-checkbox"
      />
      
      {isEditing ? (
        <div className="todo-edit">
          <input
            type="text"
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            autoFocus
          />
          <button onClick={handleUpdate} className="save-btn">Save</button>
          <button onClick={() => setIsEditing(false)} className="cancel-btn">Cancel</button>
        </div>
      ) : (
        <>
          <span 
            className="todo-text"
            onDoubleClick={() => setIsEditing(true)}
          >
            {todo.description}
          </span>
          <div className="todo-actions">
            <button onClick={() => setIsEditing(true)} className="edit-btn">
              Edit
            </button>
            <button onClick={() => onDelete(todo.todo_id)} className="delete-btn">
              Delete
            </button>
          </div>
        </>
      )}
    </li>
  );
}

export default TodoApp;