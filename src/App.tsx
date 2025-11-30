import React, { useState, useEffect } from 'react';
import { Users, Plus, History, Trash2, RefreshCw, Sparkles } from 'lucide-react';
import './App.css';

interface Friend {
  id: string;
  name: string;
  isCustom: boolean;
}

interface HistoryEntry {
  date: string;
  payers: string[];
  type: 'single' | 'split';
}

export default function BillSplitter() {
  const defaultFriends: Friend[] = [
    { id: '1', name: 'Apoorv', isCustom: false },
    { id: '2', name: 'Bhavishya', isCustom: false },
    { id: '3', name: 'Sauhard', isCustom: false },
    { id: '4', name: 'Rishant', isCustom: false },
    { id: '5', name: 'Ankush', isCustom: false },
  ];

  const [friends, setFriends] = useState<Friend[]>(defaultFriends);
  const [selectedFriends, setSelectedFriends] = useState<string[]>([]);
  const [splitType, setSplitType] = useState<'single' | 'split'>('single');
  const [isSelecting, setIsSelecting] = useState(false);
  const [result, setResult] = useState<string[] | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [newFriendName, setNewFriendName] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  // Load history from localStorage on mount
  useEffect(() => {
    const savedHistory = localStorage.getItem('billSplitterHistory');
    if (savedHistory) {
      setHistory(JSON.parse(savedHistory));
    }
  }, []);

  // Save history to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('billSplitterHistory', JSON.stringify(history));
  }, [history]);

  const toggleFriend = (friendId: string) => {
    setSelectedFriends(prev =>
      prev.includes(friendId)
        ? prev.filter(id => id !== friendId)
        : [...prev, friendId]
    );
  };

  const addNewFriend = () => {
    if (newFriendName.trim()) {
      const newFriend: Friend = {
        id: Date.now().toString(),
        name: newFriendName.trim(),
        isCustom: true,
      };
      setFriends([...friends, newFriend]);
      setNewFriendName('');
      setShowAddForm(false);
    }
  };

  const selectPayer = () => {
    if (selectedFriends.length === 0) {
      alert('Please select at least one friend!');
      return;
    }

    if (splitType === 'split' && selectedFriends.length < 2) {
      alert('Please select at least 2 friends for split payment!');
      return;
    }

    setIsSelecting(true);
    setResult(null);

    // Simulate selection animation
    setTimeout(() => {
      const shuffled = [...selectedFriends].sort(() => Math.random() - 0.5);
      const selected = splitType === 'single' 
        ? [shuffled[0]] 
        : [shuffled[0], shuffled[1]];
      
      const payerNames = selected.map(id => 
        friends.find(f => f.id === id)?.name || ''
      );

      setResult(payerNames);
      setIsSelecting(false);

      // Add to history
      const newEntry: HistoryEntry = {
        date: new Date().toLocaleString(),
        payers: payerNames,
        type: splitType,
      };
      setHistory(prev => [newEntry, ...prev]);
    }, 2000);
  };

  const resetSelection = () => {
    setResult(null);
    setSelectedFriends([]);
  };

  const clearHistory = () => {
    if (window.confirm('Are you sure you want to clear all history?')) {
      setHistory([]);
      localStorage.removeItem('billSplitterHistory');
    }
  };

  return (
    <div className="app-container">
      <div className="content-wrapper">
        {/* Header */}
        <div className="header">
          <div className="title-wrapper">
            <Sparkles className="sparkle-icon" />
            <h1 className="main-title">Who Pays Today?</h1>
            <Sparkles className="sparkle-icon" />
          </div>
          <p className="subtitle">Let fate decide who pays the bill!</p>
        </div>

        {/* Main Card */}
        <div className="main-card">
          
          {!result ? (
            <>
              {/* Friends Selection */}
              <div className="section">
                <div className="section-header">
                  <h2 className="section-title">
                    <Users className="icon" />
                    Select Friends Present
                  </h2>
                  <button
                    onClick={() => setShowAddForm(!showAddForm)}
                    className="add-friend-btn"
                  >
                    <Plus className="icon-sm" />
                    Add Friend
                  </button>
                </div>

                {/* Add Friend Form */}
                {showAddForm && (
                  <div className="add-form">
                    <input
                      type="text"
                      value={newFriendName}
                      onChange={(e) => setNewFriendName(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && addNewFriend()}
                      placeholder="Enter friend's name"
                      className="friend-input"
                    />
                    <button
                      onClick={addNewFriend}
                      className="add-btn"
                    >
                      Add
                    </button>
                  </div>
                )}

                {/* Friends Grid */}
                <div className="friends-grid">
                  {friends.map(friend => (
                    <button
                      key={friend.id}
                      onClick={() => toggleFriend(friend.id)}
                      className={`friend-btn ${selectedFriends.includes(friend.id) ? 'selected' : ''}`}
                    >
                      {friend.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Split Type Selection */}
              <div className="section">
                <h2 className="section-title">Payment Type</h2>
                <div className="payment-grid">
                  <button
                    onClick={() => setSplitType('single')}
                    className={`payment-btn ${splitType === 'single' ? 'active' : ''}`}
                  >
                    <div className="payment-title">Single Person</div>
                    <div className="payment-desc">One pays all</div>
                  </button>
                  <button
                    onClick={() => setSplitType('split')}
                    className={`payment-btn ${splitType === 'split' ? 'active' : ''}`}
                  >
                    <div className="payment-title">Split Between Two</div>
                    <div className="payment-desc">Share the cost</div>
                  </button>
                </div>
              </div>

              {/* Select Button */}
              <button
                onClick={selectPayer}
                disabled={isSelecting}
                className="select-btn"
              >
                {isSelecting ? (
                  <span className="btn-content">
                    <RefreshCw className="icon-spin" />
                    Selecting...
                  </span>
                ) : (
                  'Who Pays Today?'
                )}
              </button>
            </>
          ) : (
            /* Result Display */
            <div className="result-container">
              <div className="result-content">
                <Sparkles className="result-icon" />
                <h2 className="result-title">
                  {result.length === 1 ? `${result[0]} Pays Today!` : `${result[0]} & ${result[1]} Split!`}
                </h2>
                <p className="result-subtitle">
                  {result.length === 1 
                    ? 'Better luck next time!' 
                    : 'Share the bill together!'}
                </p>
              </div>
              
              <button
                onClick={resetSelection}
                className="reset-btn"
              >
                <RefreshCw className="icon-sm" />
                Select Again
              </button>
            </div>
          )}

          {/* History Buttons */}
          <div className="history-actions">
            <button
              onClick={() => setShowHistory(!showHistory)}
              className="history-btn"
            >
              <History className="icon-sm" />
              {showHistory ? 'Hide History' : 'View History'}
            </button>
            {history.length > 0 && (
              <button
                onClick={clearHistory}
                className="clear-btn"
              >
                <Trash2 className="icon-sm" />
              </button>
            )}
          </div>

          {/* History Display */}
          {showHistory && (
            <div className="history-section">
              <h3 className="history-title">Payment History</h3>
              {history.length === 0 ? (
                <p className="history-empty">No history yet. Start selecting!</p>
              ) : (
                <div className="history-list">
                  {history.map((entry, index) => (
                    <div key={index} className="history-item">
                      <div className="history-header">
                        <div className="history-payer">
                          {entry.payers.length === 1 
                            ? `${entry.payers[0]} paid` 
                            : `${entry.payers[0]} & ${entry.payers[1]} split`}
                        </div>
                        <div className="history-date">{entry.date}</div>
                      </div>
                      <div className="history-type">
                        Type: {entry.type === 'single' ? 'Single Person' : 'Split Between Two'}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}