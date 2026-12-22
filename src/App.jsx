import React, { useState, useEffect } from 'react';

function ItemList({ items, onSelect }) {
  return (
    <ul>
      {items.map((item) => (
        <li key={item.id}>
          <button onClick={() => onSelect(item)}>
            {item.name}
          </button>
        </li>
      ))}
    </ul>
  );
}

function ItemDetail({ item, onBack }) {
  return (
    <section>
      <h2>{item.name}</h2>
      <p>{item.description}</p>
      <button onClick={onBack}>Back</button>
    </section>
  );
}

function AddItemForm({ onAdd }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();

    if (!name.trim()) {
      setError('Name is required');
      return;
    }

    setError('');

    try {
      await onAdd({
        name: name.trim(),
        description: description.trim()
      });
      setName('');
      setDescription('');
    } catch {
      setError('Failed to add item');
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>Add Item</h2>

      <label htmlFor="name">Name</label>
      <input
        id="name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

      <label htmlFor="description">Description</label>
      <textarea
        id="description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />

      <button type="submit">Add</button>

      {error && <p role="alert">{error}</p>}
    </form>
  );
}

export default function App() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedItem, setSelectedItem] = useState(null);

  async function fetchItems() {
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/items');

      if (!response.ok) {
        throw new Error('Request failed');
      }

      const data = await response.json();
      setItems(Array.isArray(data) ? data : data.items);
    } catch {
      setError('Error: Failed to load items');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchItems();
  }, []);

  async function addItem(item) {
    const response = await fetch('/api/items', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(item)
    });

    if (!response.ok) {
      throw new Error('Failed to add item');
    }

    await fetchItems();
  }

  return (
    <div>
      <h1>Items</h1>

      {loading && <p role="status">Loading...</p>}
      {error && <p role="alert">{error}</p>}

      {!loading && !error && (
        selectedItem ? (
          <ItemDetail
            item={selectedItem}
            onBack={() => setSelectedItem(null)}
          />
        ) : (
          <>
            <ItemList
              items={items}
              onSelect={setSelectedItem}
            />
            <AddItemForm onAdd={addItem} />
          </>
        )
      )}
    </div>
  );
}