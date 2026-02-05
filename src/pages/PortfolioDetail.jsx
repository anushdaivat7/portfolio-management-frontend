

import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { portfolioAPI, tradeAPI, marketAPI } from '../services/api';

export default function PortfolioDetail() {
  const { id } = useParams();
  const portfolioId = Number(id);

  // ===== MODES =====
  const [mode, setMode] = useState('BUY');           // BUY | SELL
  const [priceMode, setPriceMode] = useState('LIVE'); // LIVE | MANUAL

  // ===== TRADE STATES =====
  const [symbol, setSymbol] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [manualPrice, setManualPrice] = useState('');
  const [livePrice, setLivePrice] = useState(null);

  // ===== DATA =====
  const [holdings, setHoldings] = useState([]);

  // ===== WITHDRAW =====
  const [withdrawAmount, setWithdrawAmount] = useState('');

  // ===== LOAD HOLDINGS =====
  useEffect(() => {
    loadHoldings();
  }, [portfolioId]);

  const loadHoldings = async () => {
    try {
      const res = await portfolioAPI.getHoldings(portfolioId);
      setHoldings(res.data);
    } catch {
      toast.error('Failed to load holdings');
    }
  };

  // ===== CURRENT HOLDING =====
  const currentHolding = holdings.find(h => h.symbol === symbol);
  const availableQty = currentHolding ? currentHolding.quantity : 0;

  // ===== FETCH LIVE PRICE =====
  const fetchLivePrice = async () => {
    if (!symbol) return toast.error('Enter symbol');
    try {
      const res = await marketAPI.getLivePrice(symbol);
      setLivePrice(res.data.price);
    } catch {
      toast.error('Unable to fetch live price');
    }
  };

  // ===== VALIDATION =====
  const validateTrade = () => {
    if (!symbol) {
      toast.error('Enter stock symbol');
      return false;
    }

    if (quantity <= 0) {
      toast.error('Quantity must be greater than 0');
      return false;
    }

    if (mode === 'SELL' && quantity > availableQty) {
      toast.error(`Available quantity: ${availableQty}`);
      return false;
    }

    if (priceMode === 'MANUAL') {
      if (!manualPrice || Number(manualPrice) <= 0) {
        toast.error('Enter valid manual price');
        return false;
      }
    }

    return true;
  };

  // ===== EXECUTE TRADE =====
  const executeTrade = async () => {
    if (!validateTrade()) return;

    const price =
      priceMode === 'MANUAL' ? Number(manualPrice) : undefined;

    try {
      if (mode === 'BUY') {
        await tradeAPI.buy(portfolioId, symbol, quantity, price);
        toast.success('Stock bought successfully');
      } else {
        await tradeAPI.sell(portfolioId, symbol, quantity, price);
        toast.success('Stock sold successfully');
      }

      // reset
      setQuantity(1);
      setSymbol('');
      setManualPrice('');
      setLivePrice(null);
      loadHoldings();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Trade failed');
    }
  };

  // ===== WITHDRAW =====
  const withdraw = async () => {
    if (!withdrawAmount || Number(withdrawAmount) <= 0) {
      return toast.error('Enter valid withdraw amount');
    }

    try {
      await portfolioAPI.withdrawFunds(
        portfolioId,
        Number(withdrawAmount)
      );
      toast.success(`₹${withdrawAmount} withdrawn`);
      setWithdrawAmount('');
    } catch (e) {
      toast.error(
        e.response?.data?.message ||
          'Insufficient balance. Withdrawal failed.'
      );
    }
  };

  // ===== TOTAL VALUE =====
  const effectivePrice =
    priceMode === 'MANUAL' ? manualPrice : livePrice;

  const totalValue =
    effectivePrice ? (effectivePrice * quantity).toFixed(2) : '—';

  // ===== UI =====
  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-4xl font-bold">
        Client Portfolio #{portfolioId}
      </h1>

      {/* BUY / SELL TOGGLE */}
      <div className="flex gap-3">
        <button
          onClick={() => setMode('BUY')}
          className={`btn-secondary ${
            mode === 'BUY' && 'bg-success/30'
          }`}
        >
          Buy
        </button>
        <button
          onClick={() => setMode('SELL')}
          className={`btn-secondary ${
            mode === 'SELL' && 'bg-danger/30'
          }`}
        >
          Sell
        </button>
      </div>

      {/* TRADE CARD */}
      <div className="glass-card space-y-4 max-w-md-full">
        {/* PRICE MODE */}
        <div className="flex gap-3">
          <button
            onClick={() => setPriceMode('LIVE')}
            className={`btn-secondary ${
              priceMode === 'LIVE' && 'bg-primary/30'
            }`}
          >
            Live Price
          </button>
          <button
            onClick={() => setPriceMode('MANUAL')}
            className={`btn-secondary ${
              priceMode === 'MANUAL' && 'bg-primary/30'
            }`}
          >
            Manual Price
          </button>
        </div>

        {/* SYMBOL */}
        <input
          className="input-field"
          placeholder="Symbol (TCS, RELIANCE)"
          value={symbol}
          onChange={e =>
            setSymbol(e.target.value.toUpperCase())
          }
        />

        {/* QUANTITY */}
        <input
          className="input-field"
          type="number"
          min="1"
          value={quantity}
          onChange={e => setQuantity(Number(e.target.value))}
        />

        {/* AVAILABLE QTY */}
        {mode === 'SELL' && (
          <p className="text-sm text-gray-400">
            Available Quantity: <b>{availableQty}</b>
          </p>
        )}

        {/* LIVE PRICE */}
        {priceMode === 'LIVE' && (
          <>
            <button
              onClick={fetchLivePrice}
              className="btn-secondary"
            >
              Get Live Price
            </button>
            {livePrice && (
              <p className="font-semibold">
                Live Price: ₹{livePrice}
              </p>
            )}
          </>
        )}

        {/* MANUAL PRICE */}
        {priceMode === 'MANUAL' && (
          <input
            className="input-field"
            type="number"
            placeholder="Enter manual price"
            value={manualPrice}
            onChange={e => setManualPrice(e.target.value)}
          />
        )}

        {/* TOTAL */}
        <div className="flex justify-between text-sm">
          <span>Total Value</span>
          <span className="font-bold">₹{totalValue}</span>
        </div>

        {/* EXECUTE */}
        <button
          onClick={executeTrade}
          className="btn-primary"
        >
          Confirm {mode}
        </button>
      </div>

      {/* HOLDINGS + WITHDRAW */}
{/* <div className="grid grid-cols-1 lg:grid-cols-2 gap-6"> */}
<div className="flex flex-col gap-6">

  {/* HOLDINGS */}
  <div>
    <h3 className="text-xl font-bold mb-2">Holdings</h3>
    {holdings.length === 0 && (
      <p className="text-gray-400">No holdings yet</p>
    )}
    {holdings.map(h => (
      <div
        key={h.id}
        className="flex justify-between glass-card mb-2 p-3"
      >
        <span>{h.symbol}</span>
        <span>Qty: {h.quantity}</span>
      </div>
    ))}
  </div>

  {/* WITHDRAW */}
  <div className="glass-card space-y-4 h-fit">
    <h3 className="text-xl font-bold text-red-400">
      Withdraw Funds
    </h3>

    <input
      type="number"
      min="1"
      className="input-field"
      placeholder="Enter amount (₹)"
      value={withdrawAmount}
      onChange={e => setWithdrawAmount(e.target.value)}
    />

    <button
      onClick={withdraw}
      className="btn-primary bg-red-600 hover:bg-red-700"
    >
      Withdraw Amount
    </button>
  </div>

</div>
    </div>
  );
}
