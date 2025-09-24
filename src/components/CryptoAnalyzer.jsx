import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, AreaChart, Area } from 'recharts';
import { Search, TrendingUp, AlertTriangle, DollarSign, Database, Brain, FileText, Download, RefreshCw, ExternalLink, Clock, Shield, Activity, Users, Code, CheckCircle, XCircle } from 'lucide-react';

const CryptoAnalyzer = () => {
  const [tokenSymbol, setTokenSymbol] = useState('BTC');
  const [analysisData, setAnalysisData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [apiStatus, setApiStatus] = useState({});
  const [showReport, setShowReport] = useState(false);
  const [reportData, setReportData] = useState(null);

  // Debug: Check if API keys are loaded
  const checkAPIKeys = () => {
    const keys = {
      coinmarketcap: process.env.REACT_APP_CMC_API_KEY,
      alchemy: process.env.REACT_APP_ALCHEMY_KEY,
      messari: process.env.REACT_APP_MESSARI_KEY,
      dune: process.env.REACT_APP_DUNE_KEY,
      lunarcrush: process.env.REACT_APP_LUNARCRUSH_KEY,
      etherscan: process.env.REACT_APP_ETHERSCAN_KEY
    };
    
    console.log('🔑 API Keys Status:');
    Object.entries(keys).forEach(([name, key]) => {
      console.log(`${name}: ${key ? '✅ Found' : '❌ Missing'}`);
    });
    
    return keys;
  };

  // API Configuration
  const API_CONFIG = {
    coingecko: {
      baseUrl: 'https://api.coingecko.com/api/v3',
      key: null // Free API
    },
    alternative: {
      baseUrl: 'https://api.alternative.me',
      key: null // Free API
    }
  };

  // CoinGecko API (Free alternative while testing)
  const fetchCoinGeckoData = async (symbol) => {
    try {
      console.log(`🔄 Fetching CoinGecko data for ${symbol}...`);
      
      // Convert symbol to CoinGecko ID
      const coinId = symbol.toLowerCase() === 'btc' ? 'bitcoin' : 
                    symbol.toLowerCase() === 'eth' ? 'ethereum' :
                    symbol.toLowerCase() === 'ada' ? 'cardano' :
                    symbol.toLowerCase() === 'sol' ? 'solana' :
                    symbol.toLowerCase() === 'matic' ? 'polygon' :
                    symbol.toLowerCase() === 'link' ? 'chainlink' :
                    symbol.toLowerCase() === 'dot' ? 'polkadot' :
                    symbol.toLowerCase() === 'avax' ? 'avalanche-2' :
                    symbol.toLowerCase();

      // Get coin data
      const coinResponse = await fetch(
        `${API_CONFIG.coingecko.baseUrl}/coins/${coinId}?localization=false&tickers=false&market_data=true&community_data=true&developer_data=true`
      );

      if (!coinResponse.ok) {
        throw new Error(`Token not found. Please check the symbol: ${symbol}`);
      }

      const coinData = await coinResponse.json();
      console.log('✅ CoinGecko data received:', coinData.name);

      // Get price history
      const historyResponse = await fetch(
        `${API_CONFIG.coingecko.baseUrl}/coins/${coinId}/market_chart?vs_currency=usd&days=30&interval=daily`
      );

      const historyData = historyResponse.ok ? await historyResponse.json() : null;

      setApiStatus(prev => ({ ...prev, coingecko: 'success' }));
      return { coinData, historyData };

    } catch (error) {
      console.error('❌ CoinGecko fetch error:', error);
      setApiStatus(prev => ({ ...prev, coingecko: 'error' }));
      throw error;
    }
  };

  // Fear & Greed Index
  const fetchFearGreedData = async () => {
    try {
      console.log('🔄 Fetching Fear & Greed Index...');
      const response = await fetch(`${API_CONFIG.alternative.baseUrl}/fng/?limit=1`);
      
      if (!response.ok) {
        setApiStatus(prev => ({ ...prev, feargreed: 'error' }));
        return null;
      }

      const data = await response.json();
      console.log('✅ Fear & Greed data received');
      setApiStatus(prev => ({ ...prev, feargreed: 'success' }));
      return data.data?.[0];

    } catch (error) {
      console.error('❌ Fear & Greed fetch error:', error);
      setApiStatus(prev => ({ ...prev, feargreed: 'error' }));
      return null;
    }
  };

  // Enhanced risk calculation
  const calculateAdvancedRiskMetrics = (coinData, fearGreedData) => {
    const marketData = coinData.market_data;
    
    // Volatility calculation
    const price_change_24h = Math.abs(marketData?.price_change_percentage_24h || 0);
    const price_change_7d = Math.abs(marketData?.price_change_percentage_7d || 0);
    const price_change_30d = Math.abs(marketData?.price_change_percentage_30d || 0);
    const volatility = (price_change_24h + price_change_7d + price_change_30d) / 3;

    // Liquidity risk
    const volume_24h = marketData?.total_volume?.usd || 0;
    const market_cap = marketData?.market_cap?.usd || 1;
    const liquidity_ratio = (volume_24h / market_cap) * 100;
    const liquidity_risk = liquidity_ratio < 1 ? 8 : liquidity_ratio < 5 ? 5 : 2;

    // Market cap risk
    const market_cap_risk = market_cap < 50000000 ? 9 : 
                           market_cap < 500000000 ? 6 : 
                           market_cap < 5000000000 ? 4 : 2;

    // Fear & Greed sentiment risk
    const fearGreedValue = fearGreedData?.value || 50;
    const sentiment_risk = fearGreedValue < 20 ? 8 : 
                          fearGreedValue < 40 ? 6 : 
                          fearGreedValue > 80 ? 7 : 3;

    // Smart contract risk (simplified)
    const smart_contract_risk = coinData.asset_platform_id ? 4 : 2;

    const overall_risk_score = (volatility/10 + liquidity_risk + market_cap_risk + smart_contract_risk + sentiment_risk) / 5;

    return {
      volatility_30d: Math.min(volatility, 10),
      liquidity_risk: liquidity_risk,
      concentration_risk: market_cap_risk,
      smart_contract_risk: smart_contract_risk,
      regulatory_risk: sentiment_risk,
      overall_risk_score: overall_risk_score
    };
  };

  // Enhanced AI insights
  const generateEnhancedAIInsights = (coinData, riskMetrics, fearGreedData) => {
    const marketData = coinData.market_data;
    const change_24h = marketData?.price_change_percentage_24h || 0;
    const change_7d = marketData?.price_change_percentage_7d || 0;
    const market_cap_rank = coinData.market_cap_rank || 1000;
    const fearGreedValue = fearGreedData?.value || 50;
    
    // Multi-factor AI scoring
    let score = 50;
    
    // Price momentum
    if (change_24h > 5) score += 10;
    else if (change_24h < -5) score -= 10;
    
    if (change_7d > 15) score += 15;
    else if (change_7d < -15) score -= 15;

    // Market cap ranking
    if (market_cap_rank <= 10) score += 20;
    else if (market_cap_rank <= 50) score += 10;
    else if (market_cap_rank <= 100) score += 5;

    // Fear & Greed adjustment
    if (fearGreedValue < 25) score += 10; // Buy the fear
    else if (fearGreedValue > 75) score -= 10; // Sell the greed

    // Risk penalty
    score -= riskMetrics.overall_risk_score * 3;
    
    // Bound the score
    score = Math.max(0, Math.min(100, score));
    
    // Generate recommendation
    let recommendation, trend;
    if (score >= 75) {
      recommendation = 'STRONG BUY';
      trend = 'Very Bullish';
    } else if (score >= 60) {
      recommendation = 'BUY';
      trend = 'Bullish';
    } else if (score >= 40) {
      recommendation = 'HOLD';
      trend = 'Neutral';
    } else if (score >= 25) {
      recommendation = 'SELL';
      trend = 'Bearish';
    } else {
      recommendation = 'STRONG SELL';
      trend = 'Very Bearish';
    }
    
    const confidence = Math.abs(score - 50) + 60;
    
    return {
      sentiment_score: score,
      trend_prediction: trend,
      risk_assessment: riskMetrics.overall_risk_score < 3 ? 'Low' : 
                      riskMetrics.overall_risk_score < 6 ? 'Medium' : 'High',
      recommendation,
      confidence_level: Math.min(98, confidence),
      fear_greed_influence: fearGreedValue < 25 ? 'Extreme Fear' : 
                           fearGreedValue < 45 ? 'Fear' :
                           fearGreedValue < 55 ? 'Neutral' :
                           fearGreedValue < 75 ? 'Greed' : 'Extreme Greed'
    };
  };

  // Main data fetching function
  const fetchRealData = async (symbol) => {
    setLoading(true);
    setError(null);
    setApiStatus({});
    
    console.log(`🚀 Starting analysis for ${symbol}...`);
    
    // Check API keys first
    const keys = checkAPIKeys();
    
    try {
      // Fetch data from available APIs
      const [geckoData, fearGreedData] = await Promise.allSettled([
        fetchCoinGeckoData(symbol),
        fetchFearGreedData()
      ]);

      // Extract successful data
      const successfulGecko = geckoData.status === 'fulfilled' ? geckoData.value : null;
      const successfulFearGreed = fearGreedData.status === 'fulfilled' ? fearGreedData.value : null;

      if (!successfulGecko) {
        throw new Error('Unable to fetch cryptocurrency data. Please check the token symbol and try again.');
      }

      const { coinData, historyData } = successfulGecko;
      console.log('📊 Processing analysis data...');

      // Calculate metrics
      const riskMetrics = calculateAdvancedRiskMetrics(coinData, successfulFearGreed);
      const aiInsights = generateEnhancedAIInsights(coinData, riskMetrics, successfulFearGreed);

      // Process historical data
      const processedHistory = historyData?.prices?.map((price, index) => ({
        date: new Date(price[0]).toISOString().split('T')[0],
        price: price[1],
        volume: historyData.total_volumes?.[index]?.[1] || 0,
        market_cap: historyData.market_caps?.[index]?.[1] || 0
      })) || [];

      // Structure the analysis result
      const analysisResult = {
        basic_info: {
          symbol: coinData.symbol?.toUpperCase(),
          name: coinData.name,
          price: coinData.market_data?.current_price?.usd || 0,
          price_24h_change: coinData.market_data?.price_change_percentage_24h || 0,
          price_7d_change: coinData.market_data?.price_change_percentage_7d || 0,
          price_30d_change: coinData.market_data?.price_change_percentage_30d || 0,
          market_cap: coinData.market_data?.market_cap?.usd || 0,
          volume_24h: coinData.market_data?.total_volume?.usd || 0,
          circulating_supply: coinData.market_data?.circulating_supply || 0,
          total_supply: coinData.market_data?.total_supply || 0,
          max_supply: coinData.market_data?.max_supply || 0,
          market_cap_rank: coinData.market_cap_rank || 'N/A',
          ath: coinData.market_data?.ath?.usd || 0,
          atl: coinData.market_data?.atl?.usd || 0,
          last_updated: coinData.market_data?.last_updated || new Date().toISOString()
        },

        advanced_metrics: {
          fdv: (coinData.market_data?.current_price?.usd || 0) * (coinData.market_data?.max_supply || coinData.market_data?.total_supply || 0),
          market_cap_to_fdv: 0,
          volume_to_mcap_ratio: 0,
          
          // Community scores from CoinGecko
          community_score: coinData.community_score || null,
          developer_score: coinData.developer_score || null,
          liquidity_score: coinData.liquidity_score || null,
          
          // Social metrics
          facebook_likes: coinData.community_data?.facebook_likes || null,
          twitter_followers: coinData.community_data?.twitter_followers || null,
          reddit_subscribers: coinData.community_data?.reddit_subscribers || null,
          
          // Developer metrics
          github_forks: coinData.developer_data?.forks || null,
          github_stars: coinData.developer_data?.stars || null,
          github_subscribers: coinData.developer_data?.subscribers || null
        },

        risk_indicators: riskMetrics,
        ai_insights: aiInsights,

        market_sentiment: {
          fear_greed_index: successfulFearGreed?.value || null,
          fear_greed_classification: successfulFearGreed?.value_classification || null,
          market_mood: aiInsights.fear_greed_influence
        },

        data_sources: {
          primary_data: 'CoinGecko API (Free)',
          market_sentiment: successfulFearGreed ? 'Alternative.me Fear & Greed Index' : 'Not Available',
          api_status: apiStatus,
          last_updated: new Date().toISOString()
        },

        historical_data: processedHistory
      };

      // Calculate derived metrics
      const marketCap = analysisResult.basic_info.market_cap;
      const fdv = analysisResult.advanced_metrics.fdv;
      const volume = analysisResult.basic_info.volume_24h;
      
      analysisResult.advanced_metrics.market_cap_to_fdv = fdv > 0 ? marketCap / fdv : 0;
      analysisResult.advanced_metrics.volume_to_mcap_ratio = marketCap > 0 ? (volume / marketCap) * 100 : 0;

      console.log('✅ Analysis complete!');
      setAnalysisData(analysisResult);
      setLastUpdated(new Date());

    } catch (error) {
      console.error('❌ Analysis failed:', error);
      setError(error.message || 'Failed to fetch cryptocurrency data');
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyze = () => {
    if (tokenSymbol.trim()) {
      fetchRealData(tokenSymbol.trim().toUpperCase());
    }
  };

  // Enhanced report generation - DISPLAY ON SCREEN
  const generateScreenReport = () => {
    if (!analysisData) return;
    
    const report = {
      report_metadata: {
        token_symbol: analysisData.basic_info.symbol,
        token_name: analysisData.basic_info.name,
        analysis_timestamp: new Date().toISOString(),
        report_version: '3.0-Screen-Display'
      },
      executive_summary: {
        recommendation: analysisData.ai_insights.recommendation,
        confidence_level: analysisData.ai_insights.confidence_level,
        overall_score: analysisData.ai_insights.sentiment_score,
        risk_level: analysisData.ai_insights.risk_assessment,
        trend: analysisData.ai_insights.trend_prediction
      },
      current_market_data: {
        price: analysisData.basic_info.price,
        price_24h_change: analysisData.basic_info.price_24h_change,
        market_cap: analysisData.basic_info.market_cap,
        volume_24h: analysisData.basic_info.volume_24h,
        market_cap_rank: analysisData.basic_info.market_cap_rank
      },
      valuation_analysis: {
        fdv: analysisData.advanced_metrics.fdv,
        market_cap_to_fdv_ratio: analysisData.advanced_metrics.market_cap_to_fdv,
        volume_to_mcap_ratio: analysisData.advanced_metrics.volume_to_mcap_ratio
      },
      risk_assessment: {
        overall_risk_score: analysisData.risk_indicators.overall_risk_score,
        volatility_score: analysisData.risk_indicators.volatility_30d,
        liquidity_risk: analysisData.risk_indicators.liquidity_risk,
        market_risk: analysisData.risk_indicators.concentration_risk
      },
      market_sentiment: analysisData.market_sentiment,
      data_quality: {
        sources_used: Object.keys(analysisData.data_sources).length,
        last_updated: analysisData.data_sources.last_updated,
        api_status: analysisData.data_sources.api_status
      }
    };
    
    setReportData(report);
    setShowReport(true);
    setActiveTab('report');
  };

  // Initialize with Bitcoin
  useEffect(() => {
    fetchRealData('BTC');
  }, []);

  // Helper functions
  const formatCurrency = (value) => {
    if (!value || value === 0) return '$0.00';
    if (value >= 1e12) return `$${(value / 1e12).toFixed(2)}T`;
    if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
    if (value >= 1e6) return `$${(value / 1e6).toFixed(2)}M`;
    if (value >= 1e3) return `$${(value / 1e3).toFixed(2)}K`;
    return `$${value.toFixed(2)}`;
  };

  const formatNumber = (value) => {
    if (!value || value === 0) return '0';
    if (value >= 1e12) return `${(value / 1e12).toFixed(2)}T`;
    if (value >= 1e9) return `${(value / 1e9).toFixed(2)}B`;
    if (value >= 1e6) return `${(value / 1e6).toFixed(2)}M`;
    if (value >= 1e3) return `${(value / 1e3).toFixed(2)}K`;
    return value.toFixed(2);
  };

  const getRecommendationColor = (rec) => {
    if (rec?.includes('BUY')) return 'text-green-700 bg-green-100 border-green-300';
    if (rec === 'HOLD') return 'text-yellow-700 bg-yellow-100 border-yellow-300';
    if (rec?.includes('SELL')) return 'text-red-700 bg-red-100 border-red-300';
    return 'text-gray-700 bg-gray-100 border-gray-300';
  };

  const getRiskColor = (score) => {
    if (score < 3) return 'text-green-600 bg-green-50';
    if (score < 6) return 'text-yellow-600 bg-yellow-50';
    if (score < 8) return 'text-orange-600 bg-orange-50';
    return 'text-red-600 bg-red-50';
  };

  // Report Display Component
  const ReportTab = () => {
    if (!reportData) {
      return (
        <div className="bg-white p-8 rounded-lg shadow-lg text-center">
          <FileText className="h-16 w-16 mx-auto mb-4 text-gray-400" />
          <h3 className="text-xl font-semibold text-gray-600 mb-2">No Report Generated</h3>
          <p className="text-gray-500">Click "View Report" to create a comprehensive analysis report.</p>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        {/* Report Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 rounded-lg text-white">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-2xl font-bold mb-2">
                {reportData.report_metadata.token_name} ({reportData.report_metadata.token_symbol})
              </h2>
              <p className="text-blue-100">Professional Investment Analysis Report</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-blue-100">Generated on</p>
              <p className="font-semibold">
                {new Date(reportData.report_metadata.analysis_timestamp).toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>

        {/* Executive Summary */}
        <div className="bg-white p-6 rounded-lg shadow-lg">
          <h3 className="text-xl font-bold mb-4 text-gray-800">📋 Executive Summary</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className={`p-4 rounded-lg border-2 ${getRecommendationColor(reportData.executive_summary.recommendation)}`}>
              <h4 className="font-semibold mb-1">Recommendation</h4>
              <p className="text-xl font-bold">{reportData.executive_summary.recommendation}</p>
            </div>
            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
              <h4 className="font-semibold text-blue-800 mb-1">Confidence</h4>
              <p className="text-xl font-bold text-blue-600">
                {reportData.executive_summary.confidence_level.toFixed(1)}%
              </p>
            </div>
            <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
              <h4 className="font-semibold text-purple-800 mb-1">AI Score</h4>
              <p className="text-xl font-bold text-purple-600">
                {reportData.executive_summary.overall_score.toFixed(1)}/100
              </p>
            </div>
            <div className={`p-4 rounded-lg ${getRiskColor(reportData.risk_assessment.overall_risk_score)}`}>
              <h4 className="font-semibold mb-1">Risk Level</h4>
              <p className="text-xl font-bold">{reportData.executive_summary.risk_level}</p>
            </div>
          </div>
        </div>

        {/* Current Market Data */}
        <div className="bg-white p-6 rounded-lg shadow-lg">
          <h3 className="text-xl font-bold mb-4 text-gray-800">💰 Current Market Data</h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Current Price</p>
              <p className="text-lg font-bold">{formatCurrency(reportData.current_market_data.price)}</p>
            </div>
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">24h Change</p>
              <p className={`text-lg font-bold ${reportData.current_market_data.price_24h_change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {reportData.current_market_data.price_24h_change.toFixed(2)}%
              </p>
            </div>
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Market Cap</p>
              <p className="text-lg font-bold">{formatCurrency(reportData.current_market_data.market_cap)}</p>
            </div>
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">24h Volume</p>
              <p className="text-lg font-bold">{formatCurrency(reportData.current_market_data.volume_24h)}</p>
            </div>
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Rank</p>
              <p className="text-lg font-bold">#{reportData.current_market_data.market_cap_rank}</p>
            </div>
          </div>
        </div>

        {/* Risk Assessment */}
        <div className="bg-white p-6 rounded-lg shadow-lg">
          <h3 className="text-xl font-bold mb-4 text-gray-800">⚠️ Risk Assessment</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="p-4 bg-red-50 rounded-lg border border-red-200">
              <h4 className="font-semibold text-red-800 mb-2">Overall Risk</h4>
              <p className="text-2xl font-bold text-red-600">
                {reportData.risk_assessment.overall_risk_score.toFixed(1)}/10
              </p>
            </div>
            <div className="p-4 bg-orange-50 rounded-lg border border-orange-200">
              <h4 className="font-semibold text-orange-800 mb-2">Volatility</h4>
              <p className="text-2xl font-bold text-orange-600">
                {reportData.risk_assessment.volatility_score.toFixed(1)}/10
              </p>
            </div>
            <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
              <h4 className="font-semibold text-yellow-800 mb-2">Liquidity Risk</h4>
              <p className="text-2xl font-bold text-yellow-600">
                {reportData.risk_assessment.liquidity_risk.toFixed(1)}/10
              </p>
            </div>
            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
              <h4 className="font-semibold text-blue-800 mb-2">Market Risk</h4>
              <p className="text-2xl font-bold text-blue-600">
                {reportData.risk_assessment.market_risk.toFixed(1)}/10
              </p>
            </div>
          </div>
        </div>

        {/* Market Sentiment */}
        {reportData.market_sentiment && (
          <div className="bg-white p-6 rounded-lg shadow-lg">
            <h3 className="text-xl font-bold mb-4 text-gray-800">📊 Market Sentiment</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {reportData.market_sentiment.fear_greed_index && (
                <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                  <h4 className="font-semibold text-purple-800 mb-2">Fear & Greed Index</h4>
                  <p className="text-2xl font-bold text-purple-600">
                    {reportData.market_sentiment.fear_greed_index}/100
                  </p>
                  <p className="text-sm text-purple-700 mt-1">
                    {reportData.market_sentiment.fear_greed_classification}
                  </p>
                </div>
              )}
              <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                <h4 className="font-semibold text-green-800 mb-2">Market Mood</h4>
                <p className="text-xl font-bold text-green-600">
                  {reportData.market_sentiment.market_mood}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Data Quality */}
        <div className="bg-white p-6 rounded-lg shadow-lg">
          <h3 className="text-xl font-bold mb-4 text-gray-800">🔍 Data Quality & Sources</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-blue-50 rounded-lg">
              <h4 className="font-semibold text-blue-800 mb-2">Sources Used</h4>
              <p className="text-2xl font-bold text-blue-600">{reportData.data_quality.sources_used}</p>
            </div>
            <div className="p-4 bg-green-50 rounded-lg">
              <h4 className="font-semibold text-green-800 mb-2">Data Freshness</h4>
              <p className="text-sm font-semibold text-green-600">Real-time</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <h4 className="font-semibold text-gray-800 mb-2">Last Updated</h4>
              <p className="text-sm font-semibold text-gray-600">
                {new Date(reportData.data_quality.last_updated).toLocaleTimeString()}
              </p>
            </div>
          </div>
        </div>

        {/* Report Footer */}
        <div className="bg-gray-50 p-4 rounded-lg border text-center">
          <p className="text-sm text-gray-600">
            ⚠️ This analysis is for educational purposes only and should not be considered as financial advice.
            Always conduct your own research before making investment decisions.
          </p>
          <p className="text-xs text-gray-500 mt-2">
            Report Version: {reportData.report_metadata.report_version} | 
            Generated: {new Date(reportData.report_metadata.analysis_timestamp).toLocaleString()}
          </p>
        </div>
      </div>
    );
  };

  // Component tabs
  const OverviewTab = () => (
    <div className="space-y-6">
      {/* API Status Display */}
      <div className="bg-gradient-to-r from-blue-50 to-green-50 p-4 rounded-lg border-l-4 border-blue-500">
        <div className="flex justify-between items-center mb-3">
          <h4 className="font-semibold text-gray-800">Live Data Status</h4>
          <div className="text-xs text-gray-600">
            Updated: {lastUpdated?.toLocaleTimeString()}
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
          {Object.entries(apiStatus).map(([api, status]) => (
            <div key={api} className="flex items-center gap-1">
              {status === 'success' ? (
                <CheckCircle className="w-3 h-3 text-green-500" />
              ) : status === 'error' ? (
                <XCircle className="w-3 h-3 text-red-500" />
              ) : (
                <div className="w-3 h-3 bg-gray-300 rounded-full" />
              )}
              <span className="capitalize text-gray-700">{api}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Enhanced Price Section */}
      <div className="bg-white p-6 rounded-lg shadow-lg">
        <div className="flex justify-between items-start mb-4">
          <div>
            <div className="flex items-center gap-3">
              <h3 className="text-3xl font-bold text-gray-900">{analysisData?.basic_info.name}</h3>
              <span className="text-sm bg-blue-100 text-blue-800 px-3 py-1 rounded-full">
                #{analysisData?.basic_info.market_cap_rank}
              </span>
            </div>
            <p className="text-gray-500 text-lg">{analysisData?.basic_info.symbol}</p>
          </div>
          <div className="text-right">
            <p className="text-4xl font-bold text-gray-900">
              {formatCurrency(analysisData?.basic_info.price)}
            </p>
            <div className="flex gap-4 mt-2 text-sm">
              <span className={`${analysisData?.basic_info.price_24h_change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                24h: {analysisData?.basic_info.price_24h_change?.toFixed(2)}%
              </span>
              <span className={`${analysisData?.basic_info.price_7d_change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                7d: {analysisData?.basic_info.price_7d_change?.toFixed(2)}%
              </span>
              <span className={`${analysisData?.basic_info.price_30d_change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                30d: {analysisData?.basic_info.price_30d_change?.toFixed(2)}%
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 bg-blue-50 rounded-lg">
            <p className="text-sm text-blue-700 font-medium">Market Cap</p>
            <p className="text-xl font-bold text-blue-900">{formatCurrency(analysisData?.basic_info.market_cap)}</p>
          </div>
          <div className="p-4 bg-green-50 rounded-lg">
            <p className="text-sm text-green-700 font-medium">24h Volume</p>
            <p className="text-xl font-bold text-green-900">{formatCurrency(analysisData?.basic_info.volume_24h)}</p>
          </div>
          <div className="p-4 bg-purple-50 rounded-lg">
            <p className="text-sm text-purple-700 font-medium">Circulating Supply</p>
            <p className="text-xl font-bold text-purple-900">{formatNumber(analysisData?.basic_info.circulating_supply)}</p>
          </div>
          <div className="p-4 bg-orange-50 rounded-lg">
            <p className="text-sm text-orange-700 font-medium">Max Supply</p>
            <p className="text-xl font-bold text-orange-900">
              {analysisData?.basic_info.max_supply ? formatNumber(analysisData.basic_info.max_supply) : '∞'}
            </p>
          </div>
        </div>
      </div>

      {/* Enhanced AI Insights */}
      <div className="bg-white p-6 rounded-lg shadow-lg">
        <h4 className="text-xl font-bold mb-4 flex items-center gap-2">
          <Brain className="h-5 w-5 text-purple-600" />
          AI-Powered Analysis
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className={`p-4 rounded-lg border-2 ${getRecommendationColor(analysisData?.ai_insights.recommendation)}`}>
            <h5 className="font-semibold mb-2">Recommendation</h5>
            <p className="text-2xl font-bold">{analysisData?.ai_insights.recommendation}</p>
            <p className="text-sm mt-1">Confidence: {analysisData?.ai_insights.confidence_level?.toFixed(1)}%</p>
          </div>
          
          <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
            <h5 className="font-semibold text-blue-800 mb-2">Market Trend</h5>
            <p className="text-xl font-bold text-blue-600">{analysisData?.ai_insights.trend_prediction}</p>
            <p className="text-sm text-blue-700 mt-1">AI Score: {analysisData?.ai_insights.sentiment_score?.toFixed(1)}/100</p>
          </div>
          
          <div className="p-4 bg-red-50 rounded-lg border border-red-200">
            <h5 className="font-semibold text-red-800 mb-2">Risk Assessment</h5>
            <p className="text-xl font-bold text-red-600">{analysisData?.ai_insights.risk_assessment}</p>
            <p className="text-sm text-red-700 mt-1">Risk Score: {analysisData?.risk_indicators.overall_risk_score?.toFixed(1)}/10</p>
          </div>
        </div>

        {/* Market Sentiment */}
        {analysisData?.market_sentiment?.fear_greed_index && (
          <div className="mt-6 p-4 bg-gradient-to-r from-pink-50 to-purple-50 rounded-lg border border-pink-200">
            <h5 className="font-semibold text-purple-800 mb-3">Market Sentiment (Fear & Greed Index)</h5>
            <div className="flex items-center gap-4">
              <div className="text-3xl font-bold text-purple-600">
                {analysisData.market_sentiment.fear_greed_index}/100
              </div>
              <div className="flex-1">
                <div className="text-sm text-purple-700 mb-1">
                  {analysisData.market_sentiment.fear_greed_classification} - {analysisData.market_sentiment.market_mood}
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div 
                    className="bg-gradient-to-r from-red-500 via-yellow-500 to-green-500 h-3 rounded-full transition-all duration-1000" 
                    style={{ width: `${analysisData.market_sentiment.fear_greed_index}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Historical Chart */}
      {analysisData?.historical_data?.length > 0 && (
        <div className="bg-white p-6 rounded-lg shadow-lg">
          <h4 className="text-xl font-bold mb-4">Price History (30 Days)</h4>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={analysisData.historical_data}>
                <defs>
                  <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip formatter={(value) => [formatCurrency(value), 'Price']} />
                <Area type="monotone" dataKey="price" stroke="#3b82f6" fillOpacity={1} fill="url(#colorPrice)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );

  const AdvancedMetricsTab = () => (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg shadow-lg">
        <h4 className="text-xl font-bold mb-4">Advanced Valuation Metrics</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-4 border rounded-lg">
            <h5 className="font-semibold text-gray-800">FDV</h5>
            <p className="text-2xl font-bold text-blue-600">
              {formatCurrency(analysisData?.advanced_metrics.fdv)}
            </p>
            <p className="text-sm text-gray-500">Fully Diluted Valuation</p>
          </div>
          
          <div className="p-4 border rounded-lg">
            <h5 className="font-semibold text-gray-800">Market Cap to FDV</h5>
            <p className="text-2xl font-bold text-green-600">
              {(analysisData?.advanced_metrics.market_cap_to_fdv * 100)?.toFixed(1)}%
            </p>
            <p className="text-sm text-gray-500">Token distribution</p>
          </div>
          
          <div className="p-4 border rounded-lg">
            <h5 className="font-semibold text-gray-800">Volume/MCap Ratio</h5>
            <p className="text-2xl font-bold text-purple-600">
              {analysisData?.advanced_metrics.volume_to_mcap_ratio?.toFixed(2)}%
            </p>
            <p className="text-sm text-gray-500">Liquidity indicator</p>
          </div>
        </div>

        {/* Community & Developer Scores */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          {analysisData?.advanced_metrics.community_score && (
            <div className="p-4 bg-blue-50 rounded-lg">
              <h5 className="font-semibold text-blue-800">Community Score</h5>
              <p className="text-xl font-bold text-blue-600">
                {analysisData.advanced_metrics.community_score.toFixed(1)}/100
              </p>
            </div>
          )}
          {analysisData?.advanced_metrics.developer_score && (
            <div className="p-4 bg-green-50 rounded-lg">
              <h5 className="font-semibold text-green-800">Developer Score</h5>
              <p className="text-xl font-bold text-green-600">
                {analysisData.advanced_metrics.developer_score.toFixed(1)}/100
              </p>
            </div>
          )}
          {analysisData?.advanced_metrics.liquidity_score && (
            <div className="p-4 bg-purple-50 rounded-lg">
              <h5 className="font-semibold text-purple-800">Liquidity Score</h5>
              <p className="text-xl font-bold text-purple-600">
                {analysisData.advanced_metrics.liquidity_score.toFixed(1)}/100
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const RiskTab = () => {
    const riskData = [
      { subject: 'Volatility', value: Math.min(analysisData?.risk_indicators.volatility_30d || 0, 10), fullMark: 10 },
      { subject: 'Liquidity', value: analysisData?.risk_indicators.liquidity_risk || 0, fullMark: 10 },
      { subject: 'Market Size', value: analysisData?.risk_indicators.concentration_risk || 0, fullMark: 10 },
      { subject: 'Smart Contract', value: analysisData?.risk_indicators.smart_contract_risk || 0, fullMark: 10 },
      { subject: 'Regulatory', value: analysisData?.risk_indicators.regulatory_risk || 0, fullMark: 10 }
    ];

    return (
      <div className="space-y-6">
        <div className="bg-white p-6 rounded-lg shadow-lg">
          <h4 className="text-xl font-bold mb-4">Risk Analysis Dashboard</h4>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={riskData}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="subject" />
                  <PolarRadiusAxis angle={90} domain={[0, 10]} />
                  <Radar name="Risk Score" dataKey="value" stroke="#ef4444" fill="#ef4444" fillOpacity={0.3} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
            
            <div className="space-y-4">
              {Object.entries(analysisData?.risk_indicators || {}).map(([key, value]) => {
                if (key === 'overall_risk_score') return null;
                const riskScore = typeof value === 'number' ? value : 0;
                return (
                  <div key={key} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                    <span className="font-medium capitalize">{key.replace('_', ' ')}</span>
                    <div className="flex items-center gap-2">
                      <span className="font-bold">{riskScore.toFixed(1)}/10</span>
                      <div className={`px-2 py-1 rounded text-xs ${getRiskColor(riskScore)}`}>
                        {riskScore < 3 ? 'Low' : riskScore < 6 ? 'Medium' : riskScore < 8 ? 'High' : 'Very High'}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          
          <div className="mt-6 p-4 bg-red-50 rounded-lg border border-red-200">
            <h5 className="font-semibold text-red-800 mb-2">
              Overall Risk Score: {analysisData?.risk_indicators.overall_risk_score?.toFixed(1)}/10
            </h5>
            <p className="text-sm text-red-700">
              Risk Level: <span className="font-semibold">{analysisData?.ai_insights.risk_assessment}</span>
            </p>
          </div>
        </div>
      </div>
    );
  };

  const DataSourcesTab = () => (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg shadow-lg">
        <h4 className="text-xl font-bold mb-4">Data Sources & API Status</h4>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-4 border rounded-lg">
            <div className="flex items-center gap-2 mb-3">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <h5 className="font-semibold text-gray-800">CoinGecko API (Primary)</h5>
            </div>
            <div className="space-y-1 text-sm text-gray-600">
              <p>• Real-time market data</p>
              <p>• Historical price charts</p>
              <p>• Community & developer scores</p>
              <p>• Free tier - No API key required</p>
            </div>
          </div>

          <div className="p-4 border rounded-lg">
            <div className="flex items-center gap-2 mb-3">
              {apiStatus.feargreed === 'success' ? (
                <CheckCircle className="w-4 h-4 text-green-500" />
              ) : (
                <XCircle className="w-4 h-4 text-red-500" />
              )}
              <h5 className="font-semibold text-gray-800">Fear & Greed Index</h5>
            </div>
            <div className="space-y-1 text-sm text-gray-600">
              <p>• Market sentiment analysis</p>
              <p>• Fear & Greed scoring</p>
              <p>• Updated daily</p>
              <p>• Free API</p>
            </div>
          </div>
        </div>

        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <h5 className="font-semibold text-blue-800 mb-2">Current Setup</h5>
          <div className="text-sm text-blue-700">
            <p>✅ Using CoinGecko free API for reliable crypto data</p>
            <p>✅ Fear & Greed Index for market sentiment</p>
            <p>⚠️ Premium APIs require backend proxy to avoid CORS issues</p>
          </div>
        </div>
      </div>
    </div>
  );

  // Loading State
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="h-12 w-12 animate-spin mx-auto mb-4 text-blue-600" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Fetching Real Cryptocurrency Data</h2>
          <p className="text-gray-600">Connecting to live APIs...</p>
          <div className="mt-4 text-sm text-gray-500 space-y-1">
            <p>• CoinGecko API - Market data</p>
            <p>• Fear & Greed Index - Sentiment</p>
            <p>• Processing AI analysis</p>
          </div>
        </div>
      </div>
    );
  }

  // Error State
  if (error) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center max-w-md">
          <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-red-600" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Failed to Load Data</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => fetchRealData(tokenSymbol)}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors mb-4"
          >
            Try Again
          </button>
          <div className="text-sm text-gray-500">
            <p>🔍 Check the token symbol</p>
            <p>🌐 Verify internet connection</p>
            <p>🔄 Try refreshing the page</p>
          </div>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'overview', label: 'Overview', icon: TrendingUp, component: OverviewTab },
    { id: 'advanced', label: 'Advanced', icon: Activity, component: AdvancedMetricsTab },
    { id: 'risk', label: 'Risk Analysis', icon: AlertTriangle, component: RiskTab },
    { id: 'sources', label: 'Data Sources', icon: Database, component: DataSourcesTab },
    { id: 'report', label: 'Report', icon: FileText, component: ReportTab }
  ];

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="flex gap-1">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
              <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse"></div>
            </div>
            <h1 className="text-3xl font-bold text-gray-900">
              Real-Time Crypto Investment Analyzer
            </h1>
          </div>
          <p className="text-gray-600 mb-4">
            Live cryptocurrency data with AI-powered analysis and professional reports
          </p>
          
          {/* Search Section */}
          <div className="flex gap-4 items-center flex-wrap">
            <div className="flex-1 max-w-md">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Enter symbol (BTC, ETH, ADA, SOL, MATIC)"
                  value={tokenSymbol}
                  onChange={(e) => setTokenSymbol(e.target.value.toUpperCase())}
                  onKeyPress={(e) => e.key === 'Enter' && handleAnalyze()}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            <button
              onClick={handleAnalyze}
              disabled={loading}
              className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              <Brain className="h-4 w-4" />
              {loading ? 'Analyzing...' : 'Real Analysis'}
            </button>
            <button
              onClick={generateScreenReport}
              disabled={!analysisData || loading}
              className="flex items-center gap-2 px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
            >
              <FileText className="h-4 w-4" />
              View Report
            </button>
          </div>

          {/* Quick Access */}
          <div className="mt-4 flex gap-2 flex-wrap">
            {['BTC', 'ETH', 'ADA', 'SOL', 'MATIC', 'LINK', 'DOT', 'AVAX'].map((symbol) => (
              <button
                key={symbol}
                onClick={() => {
                  setTokenSymbol(symbol);
                  fetchRealData(symbol);
                }}
                className="px-3 py-1 text-sm bg-white border border-gray-300 rounded-full hover:bg-gray-50 transition-colors"
              >
                {symbol}
              </button>
            ))}
          </div>
        </div>
        
        {/* Navigation */}
        <div className="flex flex-wrap gap-2 mb-6">
          {tabs.map((tab) => {
            const IconComponent = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-50'
                }`}
              >
                <IconComponent className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
        
        {/* Content */}
        <div className="mb-8">
          {analysisData && tabs.find(tab => tab.id === activeTab)?.component()}
        </div>
        
        {/* Footer */}
        <div className="text-center text-gray-500 text-sm border-t pt-4">
          <p>🔴 Real Data • 🤖 AI Analysis • 📊 Live APIs • ⚡ Screen Reports</p>
          <p className="mt-1">⚠️ Educational analysis only. Always DYOR before investing.</p>
          {lastUpdated && (
            <p className="mt-1 text-xs">Last updated: {lastUpdated.toLocaleString()}</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default CryptoAnalyzer;