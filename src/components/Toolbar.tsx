import { useEffect, useState } from 'react';
import {
  REFRESH_INTERVAL_OPTIONS,
  THEME_OPTIONS,
  VIEW_MODE_OPTIONS,
  loadToolbarOptionsOpen,
  saveToolbarOptionsOpen,
} from '../logic';
import type {
  RefreshIntervalOption,
  RoomFilters,
  RoomViewMode,
  ThemeMode,
} from '../types';

interface ToolbarProps {
  title: string;
  filters: RoomFilters;
  refreshInterval: RefreshIntervalOption;
  onFiltersChange: (next: Partial<RoomFilters>) => void;
  onRefreshIntervalChange: (value: RefreshIntervalOption) => void;
  onManualRefresh: () => void;
  onEnableNotifications: () => void;
  notifyOnEnter: boolean;
  notifyOnExit: boolean;
  onToggleNotifyOnEnter: () => void;
  onToggleNotifyOnExit: () => void;
  notificationSupported: boolean;
  notificationPermission: NotificationPermission | 'unsupported';
  isRefreshing: boolean;
  visibleCount: number;
  totalCount: number;
  favoriteCount: number;
  lastUpdatedLabel: string;
  theme: ThemeMode;
  onThemeChange: (value: ThemeMode) => void;
  viewMode: RoomViewMode;
  onViewModeChange: (value: RoomViewMode) => void;
}

interface NotifyRowProps {
  notificationLabel: string;
  notificationPermission: NotificationPermission | 'unsupported';
  notificationSupported: boolean;
  notifyOnEnter: boolean;
  notifyOnExit: boolean;
  onEnableNotifications: () => void;
  onToggleNotifyOnEnter: () => void;
  onToggleNotifyOnExit: () => void;
}

function ToolbarNotifyRow({
  notificationLabel,
  notificationPermission,
  notificationSupported,
  notifyOnEnter,
  notifyOnExit,
  onEnableNotifications,
  onToggleNotifyOnEnter,
  onToggleNotifyOnExit,
}: NotifyRowProps) {
  return (
    <div className="toolbar-actions toolbar-notify-row">
      <button
        className="btn btn-secondary"
        onClick={onEnableNotifications}
        disabled={!notificationSupported}
      >
        通知を有効化
      </button>
      <button
        className={`btn btn-secondary ${notifyOnEnter ? 'is-toggled' : ''}`}
        onClick={onToggleNotifyOnEnter}
        disabled={!notificationSupported}
      >
        入室通知
      </button>
      <button
        className={`btn btn-secondary ${notifyOnExit ? 'is-toggled' : ''}`}
        onClick={onToggleNotifyOnExit}
        disabled={!notificationSupported}
      >
        退室通知
      </button>
      <span className={`status-pill status-${notificationPermission}`}>{notificationLabel}</span>
    </div>
  );
}

interface MetaBarProps {
  visibleCount: number;
  totalCount: number;
  favoriteCount: number;
  lastUpdatedLabel: string;
}

function ToolbarMeta({ visibleCount, totalCount, favoriteCount, lastUpdatedLabel }: MetaBarProps) {
  return (
    <div className="toolbar-meta">
      <span>
        表示 {visibleCount} / 全{totalCount} ルーム
      </span>
      <span>お気に入り登録 {favoriteCount} 人</span>
      <span>最終更新: {lastUpdatedLabel}</span>
      <span>★/🔔 でお気に入り・通知設定</span>
    </div>
  );
}

export function Toolbar({
  title,
  filters,
  refreshInterval,
  onFiltersChange,
  onRefreshIntervalChange,
  onManualRefresh,
  onEnableNotifications,
  notifyOnEnter,
  notifyOnExit,
  onToggleNotifyOnEnter,
  onToggleNotifyOnExit,
  notificationSupported,
  notificationPermission,
  isRefreshing,
  visibleCount,
  totalCount,
  favoriteCount,
  lastUpdatedLabel,
  theme,
  onThemeChange,
  viewMode,
  onViewModeChange,
}: ToolbarProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isOptionsOpen, setIsOptionsOpen] = useState(() => loadToolbarOptionsOpen());

  useEffect(() => {
    saveToolbarOptionsOpen(isOptionsOpen);
  }, [isOptionsOpen]);

  const notificationLabel = !notificationSupported
    ? '通知非対応'
    : notificationPermission === 'granted'
      ? '通知ON'
      : notificationPermission === 'denied'
        ? '通知ブロック中'
        : '通知OFF';

  const notifyProps: NotifyRowProps = {
    notificationLabel,
    notificationPermission,
    notificationSupported,
    notifyOnEnter,
    notifyOnExit,
    onEnableNotifications,
    onToggleNotifyOnEnter,
    onToggleNotifyOnExit,
  };

  const metaProps: MetaBarProps = {
    visibleCount,
    totalCount,
    favoriteCount,
    lastUpdatedLabel,
  };

  return (
    <section
      className={`toolbar ${isExpanded ? 'is-toolbar-expanded' : ''} ${
        isOptionsOpen ? 'is-options-open' : ''
      }`}
    >
      <div className="toolbar-grid">
        <div className="toolbar-title-block">
          <h1 className="toolbar-title">{title}</h1>
          <button
            type="button"
            className="btn btn-secondary toolbar-options-toggle"
            onClick={() => setIsOptionsOpen((prev) => !prev)}
            aria-expanded={isOptionsOpen}
            aria-controls="toolbar-title-actions toolbar-filters toolbar-refresh toolbar-meta-wide toolbar-extra-panel"
          >
            {isOptionsOpen ? 'オプションを閉じる ▲' : 'オプションを表示 ▼'}
          </button>
          <div id="toolbar-title-actions" className="toolbar-title-actions">
            <div className="toolbar-field">
              <label className="field-label" htmlFor="viewMode">
                表示形式
              </label>
              <select
                id="viewMode"
                className="toolbar-viewmode-select"
                value={viewMode}
                onChange={(event) => onViewModeChange(event.target.value as RoomViewMode)}
                aria-label="表示形式"
              >
                {VIEW_MODE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="toolbar-field">
              <label className="field-label" htmlFor="themeMode">
                表示テーマ
              </label>
              <select
                id="themeMode"
                className="toolbar-theme-select"
                value={theme}
                onChange={(event) => onThemeChange(event.target.value as ThemeMode)}
                aria-label="表示テーマ"
              >
                {THEME_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div id="toolbar-filters" className="toolbar-section toolbar-filters">
          <span className="field-label">表示フィルタ</span>
          <div className="check-grid">
            <label>
              <input
                type="checkbox"
                checked={filters.showJapan}
                onChange={(event) => onFiltersChange({ showJapan: event.target.checked })}
              />
              日本
            </label>
            <label>
              <input
                type="checkbox"
                checked={filters.showKorea}
                onChange={(event) => onFiltersChange({ showKorea: event.target.checked })}
              />
              韓国
            </label>
            <label>
              <input
                type="checkbox"
                checked={filters.showUnlocked}
                onChange={(event) => onFiltersChange({ showUnlocked: event.target.checked })}
              />
              鍵なし
            </label>
            <label>
              <input
                type="checkbox"
                checked={filters.showLocked}
                onChange={(event) => onFiltersChange({ showLocked: event.target.checked })}
              />
              鍵あり
            </label>
            <label>
              <input
                type="checkbox"
                checked={filters.showTestRooms}
                onChange={(event) => onFiltersChange({ showTestRooms: event.target.checked })}
              />
              テストルーム
            </label>
          </div>
        </div>

        <div id="toolbar-refresh" className="toolbar-section toolbar-refresh">
          <label className="field-label" htmlFor="refreshInterval">
            自動更新
          </label>
          <div className="toolbar-refresh-body">
            <div className="toolbar-refresh-controls">
              <div className="toolbar-actions toolbar-refresh-row">
                <select
                  id="refreshInterval"
                  value={String(refreshInterval)}
                  onChange={(event) => {
                    const value = event.target.value;
                    onRefreshIntervalChange(
                      value === 'off' ? 'off' : (Number(value) as RefreshIntervalOption),
                    );
                  }}
                >
                  {REFRESH_INTERVAL_OPTIONS.map((option) => (
                    <option key={String(option.value)} value={String(option.value)}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <button className="btn btn-primary" onClick={onManualRefresh} disabled={isRefreshing}>
                  {isRefreshing ? '更新中…' : '手動更新'}
                </button>
              </div>
              <button
                type="button"
                className="btn btn-secondary toolbar-expand-toggle"
                onClick={() => setIsExpanded((prev) => !prev)}
                aria-expanded={isExpanded}
                aria-controls="toolbar-extra-panel"
              >
                {isExpanded ? '詳細を閉じる ▲' : '詳細を表示 ▼'}
              </button>
            </div>
            <div className="toolbar-notify-wide">
              <ToolbarNotifyRow {...notifyProps} />
            </div>
          </div>
        </div>
      </div>

      <div id="toolbar-meta-wide" className="toolbar-meta-wide">
        <ToolbarMeta {...metaProps} />
      </div>

      <div id="toolbar-extra-panel" className="toolbar-extra-panel toolbar-narrow-collapsible">
        <ToolbarNotifyRow {...notifyProps} />
        <ToolbarMeta {...metaProps} />
      </div>
    </section>
  );
}
