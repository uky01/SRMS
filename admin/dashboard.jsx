
import React, { useEffect, useState } from 'react';
import Adminmenu from './adminmenu';
import { useNavigate } from 'react-router-dom';
import API_URL from '../src/services/api.js';
import '../node_modules/bootstrap/dist/css/bootstrap.css';
import '../node_modules/bootstrap/dist/js/bootstrap.bundle.js';

const colors = {
  red: '#C92B39',
  dark: '#222222',
  sidebar: '#202020',
  background: '#F5F6F8',
  border: '#E5E5E5',
  green: '#299B72',
  blue: '#3A8DB5',
};

const cardStyle = {
  background: '#FFFFFF',
  border: `1px solid ${colors.border}`,
  borderRadius: '8px',
  height: '100%',
};

const sectionTitleStyle = {
  fontSize: '15px',
  fontWeight: 600,
  color: colors.dark,
  margin: 0,
};

function DashboardCard({ children, className = '', style = {} }) {
  return (
    <div
      className={className}
      style={{
        ...cardStyle,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function DashboardHeader() {
  return (
    <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
      <div>
        <h4 className="mb-1" style={{ fontWeight: 700, color: colors.dark }}>
          Dashboard
        </h4>
        <div className="text-muted" style={{ fontSize: '12px' }}>
          Welcome back, Admin
        </div>
      </div>

      <div className="d-flex flex-wrap align-items-center gap-2">
        <button className="btn btn-light border btn-sm">
          ▣ Last 7 Days⌄
        </button>

        <button className="btn btn-light border btn-sm">
          ↓ Export Report
        </button>

        <button
          className="btn btn-sm text-white"
          style={{ background: colors.red }}
        >
          + New Activity
        </button>
      </div>
    </div>
  );
}

function StatCard({ item }) {
  return (
    <DashboardCard style={{ padding: '20px', minHeight: '125px' }}>
      <div className="d-flex justify-content-between align-items-start">
        <div>
          <div className="text-muted mb-2" style={{ fontSize: '13px' }}>
            {item.description}
          </div>

          <div
            style={{
              fontSize: '25px',
              fontWeight: 700,
              color: colors.dark,
              lineHeight: 1.4,
            }}
          >
            {item.stat_value}
          </div>
        </div>

        <div
          style={{
            width: '36px',
            height: '36px',
            borderRadius: '8px',
            background: '#FFF0F0',
            color: colors.red,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '18px',
            fontWeight: 600,
          }}
        >
          {item.icon}
        </div>
      </div>

      <div className="d-flex align-items-center gap-2 mt-2">
        <span
          style={{
            fontSize: '11px',
            padding: '3px 7px',
            borderRadius: '12px',
            background: item.change_positive ? '#E8F5EE' : '#FCEAEA',
            color: item.change_positive ? colors.green : colors.red,
          }}
        >
          {item.change_positive ? '↗' : '↘'} {item.change_value}
        </span>

        <span className="text-muted" style={{ fontSize: '11px' }}>
          {item.description}
        </span>
      </div>
    </DashboardCard>
  );
}

function WeeklyOrdersChart({ weeklyOrders }) {
  const maxValue = 700;

  return (
    <DashboardCard>
      <div
        className="d-flex justify-content-between align-items-center px-3 py-3"
        style={{ borderBottom: `1px solid ${colors.border}` }}
      >
        <h6 style={sectionTitleStyle}>Last 7 Days订单</h6>
        <span className="text-muted" style={{ fontSize: '11px' }}>
          Unit: orders
        </span>
      </div>

      <div style={{ padding: '20px 18px 12px' }}>
        <div
          style={{
            height: '225px',
            display: 'flex',
            alignItems: 'stretch',
          }}
        >
          <div
            className="d-flex flex-column justify-content-between text-muted pe-2"
            style={{
              fontSize: '10px',
              paddingBottom: '22px',
              width: '30px',
              textAlign: 'right',
            }}
          >
            <span>700</span>
            <span>600</span>
            <span>400</span>
            <span>200</span>
            <span>0</span>
          </div>

          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              minWidth: 0,
            }}
          >
            <div
              style={{
                flex: 1,
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'space-around',
                borderBottom: '1px solid #DCDCDC',
                backgroundImage:
                  'linear-gradient(to bottom, transparent 24%, #EEEEEE 24%, #EEEEEE 24.5%, transparent 24.5%, transparent 49%, #EEEEEE 49%, #EEEEEE 49.5%, transparent 49.5%, transparent 74%, #EEEEEE 74%, #EEEEEE 74.5%, transparent 74.5%)',
              }}
            >
              {weeklyOrders.map((item, index) => (
                <div
                  key={item.day_label}
                  style={{
                    height: '100%',
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'flex-end',
                    padding: '0 3px',
                    minWidth: 0,
                  }}
                >
                  <span
                    style={{
                      fontSize: '10px',
                      fontWeight: 600,
                      color: '#555',
                      marginBottom: '4px',
                    }}
                  >
                    {item.order_count}
                  </span>

                  <div
                    style={{
                      width: '65%',
                      maxWidth: '34px',
                      height: `${(item.order_count / maxValue) * 100}%`,
                      minHeight: '3px',
                      background:
                        index === weeklyOrders.length - 1
                          ? '#222222'
                          : colors.red,
                      borderRadius: '4px 4px 0 0',
                    }}
                  />
                </div>
              ))}
            </div>

            <div className="d-flex justify-content-around pt-2">
              {weeklyOrders.map((item) => (
                <div
                  key={item.day_label}
                  className="text-center"
                  style={{
                    flex: 1,
                    fontSize: '10px',
                    color: item.day_label === 'Today' ? colors.dark : '#777',
                    fontWeight: item.day_label === 'Today' ? 700 : 400,
                  }}
                >
                  {item.day_label}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardCard>
  );
}

function PendingTasks({ tasks }) {
  return (
    <DashboardCard>
      <div
        className="d-flex justify-content-between align-items-center px-3 py-3"
        style={{ borderBottom: `1px solid ${colors.border}` }}
      >
        <h6 style={sectionTitleStyle}>Pending Tasks</h6>

        <span
          style={{
            background: '#FFF7E5',
            color: '#997A2B',
            padding: '3px 9px',
            borderRadius: '12px',
            fontSize: '11px',
          }}
        >
          {tasks.length} items
        </span>
      </div>

      {tasks.map((item, index) => (
        <div
          key={index}
          className="d-flex align-items-center gap-2 px-3 py-3"
          style={{
            borderBottom:
              index === tasks.length - 1
                ? 'none'
                : `1px solid ${colors.border}`,
          }}
        >
          <div
            style={{
              width: '32px',
              height: '32px',
              flexShrink: 0,
              borderRadius: '6px',
              background: item.background,
              color: item.color,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {item.icon}
          </div>

          <div
            style={{
              fontSize: '12px',
              flex: 1,
              color: '#333',
              lineHeight: 1.5,
            }}
          >
            {item.title}
          </div>

          <button
            className="btn btn-link p-0"
            style={{
              color: colors.red,
              fontSize: '12px',
              textDecoration: 'none',
              fontWeight: 600,
            }}
          >
            Handle
          </button>
        </div>
      ))}
    </DashboardCard>
  );
}

function RecentOrders({ orders }) {
  return (
    <DashboardCard>
      <div
        className="d-flex justify-content-between align-items-center px-3 py-3"
        style={{ borderBottom: `1px solid ${colors.border}` }}
      >
        <h6 style={sectionTitleStyle}>Recent Orders</h6>

        <button className="btn btn-sm btn-light border rounded-pill">
          All Orders ›
        </button>
      </div>

      <div className="table-responsive">
        <table
          className="table table-hover mb-0"
          style={{ fontSize: '12px', minWidth: '520px' }}
        >
          <thead style={{ background: '#FAFAFA' }}>
            <tr>
              <th className="px-3 py-3">Order ID</th>
              <th className="py-3">Store</th>
              <th className="py-3">Amount</th>
              <th className="py-3">Status</th>
              <th className="py-3">Time</th>
            </tr>
          </thead>

          <tbody>
            {orders.map((order) => {
              let statusColor = '#299B72';
              let statusBg = '#E8F5EE';

              if (order.status_type === 'processing') {
                statusColor = '#4385A5';
                statusBg = '#EDF7FC';
              } else if (order.status_type === 'pending') {
                statusColor = '#A17B2D';
                statusBg = '#FFF8E8';
              } else if (order.status_type === 'cancelled') {
                statusColor = '#777777';
                statusBg = '#F0F0F0';
              }

              return (
                <tr key={order.order_id}>
                  <td className="px-3 py-3 fw-semibold">{order.order_id}</td>
                  <td className="py-3">{order.store}</td>
                  <td className="py-3">${Number(order.amount).toFixed(2)}</td>

                  <td className="py-3">
                    <span
                      style={{
                        background: statusBg,
                        color: statusColor,
                        borderRadius: '12px',
                        padding: '4px 8px',
                        whiteSpace: 'nowrap',
                        fontSize: '11px',
                      }}
                    >
                      {order.status}
                    </span>
                  </td>

                  <td className="py-3 text-muted">{order.time_str}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </DashboardCard>
  );
}

function HotMenus({ hotMenus }) {
  const maxValue = hotMenus.length > 0 ? hotMenus[0].sales_count : 1;

  return (
    <DashboardCard>
      <div
        className="d-flex justify-content-between align-items-center px-3 py-3"
        style={{ borderBottom: `1px solid ${colors.border}` }}
      >
        <h6 style={sectionTitleStyle}>Hot Menus Top 5</h6>
        <span className="text-muted" style={{ fontSize: '11px' }}>
          Today Sales
        </span>
      </div>

      <div className="px-3 py-2">
        {hotMenus.map((item) => (
          <div key={item.menu_name} className="py-2">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <span
                style={{
                  fontSize: '12px',
                  fontWeight: 500,
                  color: '#333',
                }}
              >
                {item.menu_name}
              </span>

              <span
                style={{
                  fontSize: '12px',
                  fontWeight: 600,
                  color: '#333',
                }}
              >
                {item.sales_count}
              </span>
            </div>

            <div
              style={{
                height: '6px',
                background: '#EEEEEE',
                borderRadius: '10px',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  height: '100%',
                  width: `${(item.sales_count / maxValue) * 100}%`,
                  background: colors.red,
                  borderRadius: '10px',
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </DashboardCard>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchDashboard() {
      try {
        const response = await fetch(`${API_URL}/admin/dashboard`, {
          credentials: 'include',
        });
        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.message || 'Failed to fetch dashboard');
        }
        setData(result.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchDashboard();
  }, []);

  const handleLogout = async () => {
    try {
      await fetch(`${API_URL}/auth/admin/logout`, {
        method: 'POST',
        credentials: 'include'
      });
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      navigate('/admin', { replace: true });
    }
  };

  if (loading) {
    return (
      <div className="container-fluid p-0" style={{ minHeight: '100vh', background: colors.background }}>
        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
          <div className="spinner-border text-danger" role="status" style={{ width: '48px', height: '48px' }}>
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container-fluid p-0" style={{ minHeight: '100vh', background: colors.background }}>
        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="container-fluid p-0"
      style={{
        minHeight: '100vh',
        background: colors.background,
        color: colors.dark,
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif',
      }}
    >
      <div className="d-flex" style={{ minHeight: '100vh' }}>
        {/* Left Sidebar */}
        <aside
          className="d-flex flex-column"
          style={{
            width: '248px',
            minWidth: '248px',
            background: colors.sidebar,
            color: '#FFFFFF',
            minHeight: '100vh',
          }}
        >
          <div
            className="d-flex align-items-center px-3"
            style={{
              height: '64px',
              borderBottom: '1px solid #383838',
              flexShrink: 0,
            }}
          >
            <img
              src="/src/assets/logo/admin-logo-mark.svg"
              alt="Logo"
              style={{
                width: '36px',
                height: '36px',
                objectFit: 'contain',
              }}
            />

            <div className="ms-2">
              <div style={{ fontSize: '16px', fontWeight: 700 }}>
                Jollibee
              </div>
              <div style={{ fontSize: '10px', color: '#AAAAAA' }}>
                Business Management
              </div>
            </div>
          </div>

          <div className="flex-grow-1 px-2 py-3">
            <Adminmenu />
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="px-3 py-3 w-100 text-start"
            style={{
              border: 'none',
              borderTop: '1px solid #383838',
              background: 'transparent',
              fontSize: '12px',
              color: '#BBBBBB',
              cursor: 'pointer'
            }}
          >
            ⇥ Logout
          </button>
        </aside>

        {/* Main Content */}
        <main
          className="flex-grow-1"
          style={{
            minWidth: 0,
            background: colors.background,
          }}
        >
          {/* 顶部Search和Admin信息 */}
          <header
            className="d-flex justify-content-between align-items-center px-4"
            style={{
              height: '64px',
              background: '#FFFFFF',
              borderBottom: `1px solid ${colors.border}`,
            }}
          >
            <div
              className="d-flex align-items-center"
              style={{
                width: 'min(450px, 60%)',
                height: '36px',
                background: '#F7F7F7',
                border: `1px solid ${colors.border}`,
                borderRadius: '6px',
                padding: '0 12px',
              }}
            >
              <span className="text-muted me-2">⌕</span>

              <input
                type="text"
                placeholder="Search菜单、订单、Store..."
                aria-label="Search"
                style={{
                  border: 'none',
                  outline: 'none',
                  background: 'transparent',
                  width: '100%',
                  fontSize: '12px',
                }}
              />
            </div>

            <div className="d-flex align-items-center gap-3">
              <span style={{ color: '#777', fontSize: '16px' }}>♧</span>

              <div
                className="d-flex align-items-center justify-content-center"
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  background: '#F4E6E7',
                  color: colors.red,
                  fontWeight: 600,
                }}
              >
                管
              </div>

              <div>
                <div style={{ fontSize: '12px', fontWeight: 600 }}>
                  Admin
                </div>
                <div style={{ fontSize: '10px', color: '#888' }}>
                  超级Admin
                </div>
              </div>
            </div>
          </header>

          {/* Dashboard Content */}
          <div
            className="p-4"
            style={{
              maxWidth: '1600px',
              margin: '0 auto',
            }}
          >
            <DashboardHeader />

            {/* Four Stat Cards */}
            <div className="row g-3 mb-4">
              {data?.stats?.map((item) => (
                <div className="col-12 col-sm-6 col-xl-3" key={item.stat_key}>
                  <StatCard item={item} />
                </div>
              ))}
            </div>

            {/* 近七天订单和Pending Tasks */}
            <div className="row g-3 mb-4">
              <div className="col-12 col-xl-7">
                <WeeklyOrdersChart weeklyOrders={data?.weeklyOrders || []} />
              </div>

              <div className="col-12 col-xl-5">
                <PendingTasks tasks={data?.pendingTasks || []} />
              </div>
            </div>

            {/* Recent Orders和热销菜单 */}
            <div className="row g-3">
              <div className="col-12 col-xl-7">
                <RecentOrders orders={data?.recentOrders || []} />
              </div>

              <div className="col-12 col-xl-5">
                <HotMenus hotMenus={data?.hotMenus || []} />
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
