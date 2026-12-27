import { presetOrder, presets } from './presets'
import type { LightSettings } from './state'

export function themeView(scope: string, light: LightSettings): string {
  return `
  <div class="tw-layout">
  <div class="tw-editor" id="twEditor" data-scope="${scope === 'all' ? 'all' : 'one'}">
    <div class="tw-scroll" id="twScroll">
      <div class="tw-head">
        <div class="tw-head-top">
          <button class="tw-back" id="back" type="button" title="返回壁纸库">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 6-6 6 6 6"/></svg><span>壁纸库</span>
          </button>
          <span class="tw-live"><i aria-hidden="true"></i>实时生效</span>
        </div>
        <h1>界面样式</h1>
        <div class="tw-inspect-card" id="twInspectCard">
          <div class="tw-inspect-copy">
            <span class="tw-inspect-dot" aria-hidden="true"></span>
            <div><b id="twInspectStatus">界面点选已关闭</b><small id="twInspectHint">开启后可在右侧工作台点选组件</small></div>
          </div>
          <button class="tw-toggle-btn" id="pick" type="button" aria-pressed="false" aria-controls="twStage" title="开启或关闭界面点选（Esc 也可关闭）">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/></svg>
            <span>界面点选</span>
          </button>
        </div>
      </div>

      <div class="tw-scope-row">
        <span class="tw-label" id="scopeLabel">应用范围</span>
        <div class="tw-segmented" role="group" aria-labelledby="scopeLabel">
          <button type="button" data-scope="one" aria-pressed="${scope === 'all' ? 'false' : 'true'}">仅这张壁纸</button>
          <button type="button" data-scope="all" aria-pressed="${scope === 'all' ? 'true' : 'false'}">通用样式</button>
        </div>
        <button class="tw-text-btn tw-scope-reset" id="unlink" type="button" title="丢弃这张壁纸的单独设置，跟随通用样式">恢复通用</button>
      </div>

      <div class="tw-tabs" role="tablist" aria-label="样式编辑分类">
        <button type="button" class="tw-tab" id="tabAppearance" role="tab" aria-selected="true" aria-controls="panel-appearance" tabindex="0">外观</button>
        <button type="button" class="tw-tab" id="tabLight" role="tab" aria-selected="false" aria-controls="panel-light" tabindex="-1">动态光效<span class="tw-count" id="tabLightCount">${String(light.count)}</span></button>
      </div>

      <section class="tw-panel" id="panel-appearance" role="tabpanel" aria-labelledby="tabAppearance">
        <div class="tw-picker-block" id="pickerBlock">
          <button class="tw-current" id="componentTrigger" type="button" aria-haspopup="listbox" aria-expanded="false" aria-controls="componentMenu">
            <span class="tw-current-icon" id="componentIcon" aria-hidden="true"></span>
            <span class="tw-current-copy"><small id="componentState">默认外观</small><b id="componentName">对话输入框</b></span>
            <svg aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
          </button>
          <p class="tw-picker-help">点击上方组件名称可搜索和切换组件。</p>
          <div id="picked" class="tw-picked" hidden></div>
        </div>

        <section id="presetSection" aria-labelledby="presetTitle">
          <div class="tw-section-head"><h2 id="presetTitle">材质预设</h2><button class="tw-text-btn" id="clear" type="button">还原当前组件</button></div>
          <div class="tw-presets" role="radiogroup" aria-labelledby="presetTitle">
            ${presetOrder
              .map(
                (
                  name,
                ) => `<button class="tw-preset" id="${name}" type="button" role="radio" aria-checked="false" data-preset="${name}">
                  <span class="tw-swatch ${name === 'glass' ? 'deep' : name === 'plain' ? 'clear' : name}"><span class="tw-check" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m5 12.5 4.2 4.2L19 7"/></svg></span></span>
                  <span class="tw-preset-name">${presets[name].label}</span>
                </button>`,
              )
              .join('')}
          </div>
        </section>

        <section class="tw-group is-open" id="groupMaterial">
          <button class="tw-group-head" type="button" aria-expanded="true" aria-controls="groupMaterialBody">
            <span class="tw-index">01</span><span class="tw-group-title">卡片材质</span><span class="tw-group-meta" id="materialMeta">渐变 · 50%</span>
            <svg aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
          </button>
          <div class="tw-group-body" id="groupMaterialBody"><div class="tw-group-inner"><div class="tw-group-content">
            <div class="tw-surface-row">
              <label class="tw-toggle-inline"><input class="tw-switch-input" type="checkbox" id="inHasSurface" data-key="hasSurface"><span class="tw-switch" aria-hidden="true"></span><span>表面</span></label>
              <label class="tw-toggle-inline"><input class="tw-switch-input" type="checkbox" id="inHasGradient" data-key="hasGradient"><span class="tw-switch" aria-hidden="true"></span><span>渐变</span></label>
              <div class="tw-color-pair">
                <label class="tw-color-field" id="fillField" title="底色"><input type="color" id="inFill" data-key="fill" aria-label="底色"><span class="tw-color-swatch" aria-hidden="true"></span><span>底色</span></label>
                <label class="tw-color-field" id="fill2Field" title="渐变终色"><input type="color" id="inFill2" data-key="fill2" aria-label="渐变终色"><span class="tw-color-swatch" aria-hidden="true"></span><span>终色</span></label>
              </div>
            </div>
            <div class="tw-range-row"><span>不透明度</span><input type="range" id="inOpacity" data-key="opacity" min="0" max="100" value="50"><output for="inOpacity">50%</output></div>
            <div class="tw-range-row"><span>毛玻璃</span><input type="range" id="inBlur" data-key="blur" min="0" max="48" value="22"><output for="inBlur">22px</output></div>
            <div class="tw-range-row"><span>圆角</span><input type="range" id="inRadius" data-key="radius" min="0" max="56" value="24"><output for="inRadius">24px</output></div>
            <div class="tw-range-row"><span>阴影</span><input type="range" id="inShadow" data-key="shadow" min="0" max="60" value="18"><output for="inShadow">18%</output></div>
          </div></div></div>
        </section>

        <section class="tw-group" id="groupStroke">
          <button class="tw-group-head" type="button" aria-expanded="false" aria-controls="groupStrokeBody">
            <span class="tw-index">02</span><span class="tw-group-title">渐变与描边</span><span class="tw-group-meta" id="strokeMeta">1px · 55%</span>
            <svg aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
          </button>
          <div class="tw-group-body" id="groupStrokeBody" hidden><div class="tw-group-inner"><div class="tw-group-content">
            <div class="tw-range-row"><span>渐变角度</span><input type="range" id="inGradientAngle" data-key="gradientAngle" min="0" max="360" value="135"><output for="inGradientAngle">135°</output></div>
            <div class="tw-color-row">
              <label class="tw-label" for="inEdge">描边颜色</label>
              <label class="tw-color-field tw-color-field-wide" title="描边颜色"><input type="color" id="inEdge" data-key="edge" aria-label="描边颜色"><span class="tw-color-swatch" aria-hidden="true"></span><span class="tw-color-code" id="edgeCode">#FFFFFF</span></label>
            </div>
            <div class="tw-range-row"><span>线宽</span><input type="range" id="inBorder" data-key="border" min="0" max="8" value="1"><output for="inBorder">1px</output></div>
            <div class="tw-range-row"><span>描边强度</span><input type="range" id="inLine" data-key="line" min="0" max="100" value="55"><output for="inLine">55%</output></div>
          </div></div></div>
        </section>

        <section class="tw-group" id="groupType">
          <button class="tw-group-head" type="button" aria-expanded="false" aria-controls="groupTypeBody">
            <span class="tw-index">03</span><span class="tw-group-title">字体排版</span><span class="tw-group-meta" id="typeMeta">跟随默认</span>
            <svg aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
          </button>
          <div class="tw-group-body" id="groupTypeBody" hidden><div class="tw-group-inner"><div class="tw-group-content">
            <div class="tw-switch-row">
              <label class="tw-toggle-inline" for="inHasType"><input class="tw-switch-input" type="checkbox" id="inHasType" data-key="hasType"><span class="tw-switch" aria-hidden="true"></span><span>启用自定义文字</span></label>
              <span class="tw-switch-note">颜色、字体与字号</span>
            </div>
            <div class="tw-select-row" id="fontRow">
              <label class="tw-label" for="inFont">字体</label>
              <div class="tw-select-wrap" id="fontSelectWrap">
                <input id="inFont" data-key="font" maxlength="60" placeholder="搜索或输入字体名" autocomplete="off" aria-label="字体" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="fontMenu">
                <button class="tw-select-caret" id="fontCaret" type="button" aria-label="展开字体列表" tabindex="-1"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>
              </div>
            </div>
            <div class="tw-range-row"><span>字号</span><input type="range" id="inSize" data-key="size" min="10" max="48" value="15"><output for="inSize">15px</output></div>
            <div class="tw-range-row"><span>字重</span><input type="range" id="inWeight" data-key="weight" min="1" max="9" value="4"><output for="inWeight">400</output></div>
            <div class="tw-range-row"><span>字距</span><input type="range" id="inSpacing" data-key="spacing" min="-3" max="24" value="0"><output for="inSpacing">0px</output></div>
            <div class="tw-color-row">
              <label class="tw-label" for="inInk">文字颜色</label>
              <label class="tw-color-field tw-color-field-wide" title="文字颜色"><input type="color" id="inInk" data-key="ink" aria-label="文字颜色"><span class="tw-color-swatch" aria-hidden="true"></span><span class="tw-color-code" id="inkCode">#0B2239</span></label>
              <label class="tw-toggle-inline tw-italic-toggle" title="使用斜体"><input class="tw-switch-input" type="checkbox" id="inItalic" data-key="italic"><span class="tw-switch" aria-hidden="true"></span><span>斜体</span></label>
            </div>
          </div></div></div>
        </section>
        <div class="tw-inline-foot"><button class="tw-text-btn" id="clearAll" type="button">重置整套样式</button></div>
      </section>

      <section class="tw-panel" id="panel-light" role="tabpanel" aria-labelledby="tabLight" hidden>
        <section class="tw-light-showcase" aria-labelledby="lightPreviewTitle">
          <div class="tw-light-head"><span id="lightPreviewTitle">光效速览</span><span class="tw-light-summary" id="lightSummary">星芒 · 32 个 · 50%</span></div>
          <div class="tw-light-box"><div class="wg-stars" id="lightPreview" aria-hidden="true"></div></div>
        </section>
        <section class="tw-group is-open">
          <div class="tw-group-head tw-group-head-static"><span class="tw-index">01</span><span class="tw-group-title">粒子与动态</span><span class="tw-group-meta">叠加在界面之上</span></div>
          <div class="tw-group-body is-always-open"><div class="tw-group-inner"><div class="tw-group-content">
            <div class="tw-kind-head"><span class="tw-label">粒子形态</span><span class="tw-field-note">点击切换</span></div>
            <div class="tw-kind-grid" role="group" aria-label="粒子形态">
              ${['星芒', '光斑', '初雪', '微尘']
                .map((name) => {
                  const glyph =
                    name === '星芒' ? 'star' : name === '光斑' ? 'bokeh' : name === '初雪' ? 'snow' : 'dust'
                  return `<button class="tw-kind" type="button" data-kind="${name}" aria-pressed="${String(light.kind === name)}"><span class="tw-glyph ${glyph}" aria-hidden="true"></span><span>${name}</span></button>`
                })
                .join('')}
            </div>
            <div class="tw-range-row"><span>数量</span><input type="range" id="inCount" data-light="count" min="0" max="100" value="${String(light.count)}"><output for="inCount">${String(light.count)}</output></div>
            <div class="tw-range-row"><span>速度</span><input type="range" id="inSpeed" data-light="speed" min="5" max="125" value="${String(light.speed)}"><output for="inSpeed">${String(light.speed)}%</output></div>
            <div class="tw-color-row">
              <label class="tw-label" for="inLightColor">光色</label>
              <label class="tw-color-field tw-color-field-wide" title="粒子光色"><input type="color" id="inLightColor" data-light="color" aria-label="粒子光色"><span class="tw-color-swatch" aria-hidden="true"></span><span class="tw-color-code" id="lightColorCode">#FFF1C9</span></label>
            </div>
            <div class="tw-palette" role="group" aria-label="快捷光色">
              <span class="tw-field-note">快捷光色</span>
              ${(['#fff1c9', '#bfe6ff', '#ffd1df', '#c9ffdf'] as const)
                .map(
                  (color, index) =>
                    `<button class="tw-dot" type="button" data-light-color="${color}" aria-label="${['暖金', '冰蓝', '樱粉', '雾绿'][index] ?? '光色'}" aria-pressed="false" style="--c:${color}"></button>`,
                )
                .join('')}
            </div>
          </div></div></div>
        </section>
        <p class="tw-hint">光效叠加在整个工作台之上，不改变壁纸构图；数量与速度会立即生效。</p>
      </section>
    </div>

    <div class="tw-footer">
      <div class="tw-save-state" id="twSaveState"><i aria-hidden="true"></i><span id="twSaveLabel">有未保存的更改</span></div>
      <button class="tw-primary-btn" id="saveTheme" type="button"><span class="tw-save-ico" id="twSaveIcon" aria-hidden="true"></span><span id="twSaveText">保存样式</span></button>
    </div>

    <div class="tw-menu" id="componentMenu" hidden>
      <label class="tw-menu-search">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.2 4.2"/></svg>
        <input type="search" id="twSearch" placeholder="搜索组件" aria-label="搜索组件" autocomplete="off">
      </label>
      <div class="tw-menu-list" id="componentList" role="listbox" aria-label="选择要编辑的组件"></div>
    </div>
    <div class="tw-menu tw-font-menu" id="fontMenu" hidden>
      <div class="tw-font-list" id="fontList" role="listbox" aria-label="可选字体"></div>
      <div class="tw-font-menu-foot">
        <span id="fontStatus">正在读取本机字体…</span>
        <button class="tw-text-btn" id="fontRefresh" type="button" title="重新读取本机字体">刷新</button>
      </div>
    </div>
  </div>
  <aside class="tw-canvas" aria-label="DSH 工作台预览">
    <div class="tw-canvas-bar">
      <span class="tw-canvas-title"><i aria-hidden="true"></i>DSH 工作台</span>
      <span class="tw-selection-name" id="twSelected"></span>
      <button id="twRefresh" title="刷新工作台预览" aria-label="刷新工作台预览"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 5v6h-6m-10 8v-6h6M4 9a8.5 8.5 0 0 1 15.5-1L20 11M4 13l.5 3A8.5 8.5 0 0 0 20 15"/></svg></button>
    </div>
    <div class="tw-canvas-stage" id="twStage" tabindex="0" aria-label="工作台预览，在此点选组件">
      <div class="tw-viewport">
        <iframe title="DSH 工作台镜像" sandbox="allow-same-origin" tabindex="-1" inert aria-hidden="true"></iframe>
        <div class="tw-ring" hidden><span></span></div>
      </div>
    </div>
    <div class="tw-canvas-foot">
      <span id="twCanvasHint">开启界面点选后，在预览中选择组件</span>
      <button id="twZoomOut" aria-label="缩小预览">−</button>
      <output id="twZoom">100%</output>
      <button id="twZoomIn" aria-label="放大预览">＋</button>
      <button id="twZoomFit">适应窗口</button>
    </div>
  </aside>
  </div>`
}
