---
title: 大数据渲染解决方案一 — react-virtualized
sticky: 2
date: 2022-12-19 12:33:59
tags: react
categories: react
keywords: react-virtualized, react, 大数据渲染
description:  react-virtualized, react, 大数据渲染
---

前端怎么处理大数据渲染

awak, DOM结构如果过大, 网页就会出现用户操作体验上的问题, 比如滚动, 点击等常用操作. 同时, 对react的虚拟DOM计算以及虚拟DOM反映到真实DOM的压力也会很大. 当用户点击切换按钮时, 就会出现秒级的卡顿.

<!-- more -->

解决问题核心：只加载可见区域的组件

react-virtualized是一个以高效渲染大型列表和表格数据的响应式组件

推荐：https://github.com/bvaughn/react-virtualized



react-virtualized的基础组件有：

- Grid （推荐）

- List

- Table 

- Masonry 

- Collection 

除此之外，还有些高阶组件。这里grid组件比较适合做网格的，做表格也是可以的，灵活度很高。list可以做排版类的长文列表。搭配 AutoSizer, InfiniteLoader, CellMeasurer, CellMeasurerCache做样式自适应，无限滚动。

比如下拉框中无限滚动加载：
```
import VirtualList from 'virtual-list';
<Select
    value={value}
    autoFocus
    open={open}
    onBlur={() => setOpen(false)}
    onMouseEnter={() => setOpen(true)}
    style={{minWidth: 200}}
    dropdownRender={() => (
        <div onMouseDown={(e) => e.preventDefault()}>
            <div style={{minHeight: 200}}>
                <VirtualList {...val} />{' '}
            </div>
            <small>
                总数：{total} 已加载：{data.length}
            </small>
        </div>
    )}
/>

// virtual-list 组件
import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import {List, AutoSizer, InfiniteLoader, CellMeasurer, CellMeasurerCache} from 'react-virtualized';

const RowCell = styled.div`
  position: relative;
  display: block;
  overflow: hidden;
  color: rgba(0, 0, 0, 0.65);
  font-weight: 400;
  white-space: nowrap;
  text-overflow: ellipsis;
  cursor: pointer;
`;

const VirtualList = (props) => {
  const cache = new CellMeasurerCache({
    defaultHeight: 40,
    minHeight: 0,
    fixedWidth: true
  });

  const {total, data, handleChange, handleMore, optionText} = props;
  function RowRenderer(opj) {
    const {index, key, parent, style} = opj;
    return (
      <CellMeasurer cache={cache} columnIndex={0} key={key} parent={parent} rowIndex={index}>
        <RowCell
          style={style}
          onClick={() => {
            handleChange({index: index, item: data[index]});
          }}
        >
          {optionText(data[index], index)}
        </RowCell>
      </CellMeasurer>
    );
  }

  function handleHeight(height) {
    return Math.min(data.length * cache.defaultHeight + 40, height);
  }

  return (
    <AutoSizer style={{minHeight: 'max-content'}}>
      {({width, height}) => {
        return (
          <InfiniteLoader
            isRowLoaded={({index}) => {
              return index < data.length;
            }}
            loadMoreRows={() => handleMore()}
            rowCount={total}
            threshold={2}
          >
            {({onRowsRendered, registerChild}) => {
              return (
                <List
                  height={handleHeight(height)}
                  onRowsRendered={onRowsRendered}
                  ref={registerChild}
                  rowCount={data.length}
                  rowHeight={cache.rowHeight}
                  deferredMeasurementCache={cache}
                  rowRenderer={RowRenderer}
                  width={width}
                />
              );
            }}
          </InfiniteLoader>
        );
      }}
    </AutoSizer>
  );
};

VirtualList.propTypes = {
  handleMore: PropTypes.func,
  handleChange: PropTypes.func,
  optionText: PropTypes.func,
  data: PropTypes.array,
  total: PropTypes.number
};

VirtualList.defaultProps = {
  handleMore: () => {},
  handleChange: () => {},
  optionText: () => {},
  data: [],
  total: 0
};

export default VirtualList;
```

demo: https://bvaughn.github.io/react-virtualized/#/components/Table

另外：可参考https://github.com/bvaughn/react-window
同一个作者，体积更小，更快。demo: https://react-window.now.sh/#/examples/list/fixed-size