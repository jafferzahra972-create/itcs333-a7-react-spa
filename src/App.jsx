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
      <p>Price: ${item.price ?? 0}</p>
      {item.description && <p>{item.description}</p>}
      <button onClick={onBack}>Back</button>
    </section>
  );
}

function AddItemForm({ onAdd }) {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    if (!name.trim()) {
      setError('Name is required');
      return;
    }

    setError('');
    setSubmitting(true);

    try {
      await onAdd({
        name: name.trim(),
        price: Number(price) || 0
      });

      setName('');
      setPrice('');
    } catch {
      setError('Failed to add item');
    } finally {
      setSubmitting(false);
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

      <label htmlFor="price">Price</label>
      <input
        id="price"
        type="number"
        min="0"
        step="0.01"
        value={price}
        onChange={(e) => setPrice(e.target.value)}
      />

      <button type="submit" disabled={submitting}>
        Add
      </button>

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
    const response = await fetch('/api/items');

    if (!response.ok) {
      throw new Error('Failed to load items');
    }

    const data = await response.json();
    return Array.isArray(data) ? data : data.items;
  }

  useEffect(() => {
    async function loadItems() {
      setLoading(true);
      setError('');

      try {
        const data = await fetchItems();
        setItems(data);
      } catch {
        setError('Error: Failed to load items');
      } finally {
        setLoading(false);
      }
    }

    loadItems();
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

    const createdItem = await response.json();

    setItems((previous) => [
      ...previous.filter((i) => i.id !== createdItem.id),
      createdItem
    ]);

    try {
      const updatedItems = await fetchItems();

      setItems(
        updatedItems.some((i) => i.id === createdItem.id)
          ? updatedItems
          : [...updatedItems, createdItem]
      );
    } catch {
      setError('Failed to refresh items');
    }
  }

  return (
    <div>
      <h1>Items</h1>

      {loading && <p role="status">Loading...</p>}
      {error && <p role="alert">{error}</p>}

      {!loading && (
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