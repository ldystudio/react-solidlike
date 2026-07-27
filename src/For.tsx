import { cloneElement, Fragment, isValidElement, type Key, type ReactElement, type ReactNode } from "react";
import { Show, type ShowProps } from "./Show";
import { shouldRenderCondition } from "./utils";

export interface ForProps<T> extends Partial<Omit<ShowProps<unknown>, "children">> {
    /** Array to iterate over | 要遍历的数组 */
    each: T[] | readonly T[] | null | undefined;
    /** Render function for each element, receives item, index and original array | 渲染每个元素的函数，接收元素、索引和原数组 */
    children: (item: T, index: number, array: T[] | readonly T[]) => ReactNode;
    /** Function to extract key from element, defaults to index | 从元素中提取 key 的函数，默认使用索引 */
    keyExtractor?: (item: T, index: number) => Key;
    /** Wrapper element for all rendered elements | 包装所有渲染元素的元素 */
    wrapper?: ReactElement;
    /** Element rendered between items | 渲染在列表项之间的元素 */
    separator?: ReactElement;
    /** Reverse the rendering order | 倒序渲染 */
    reverse?: boolean;
}

/**
 * List rendering component, replaces array.map() in JSX
 *
 * 列表渲染组件，用于替代 JSX 中的 array.map()
 *
 * @example
 * // Basic usage | 基础用法
 * <For each={items}>
 *   {(item) => <ListItem {...item} />}
 * </For>
 *
 * @example
 * // With keyExtractor | 带 keyExtractor
 * <For each={users} keyExtractor={(user) => user.id}>
 *   {(user) => <UserCard user={user} />}
 * </For>
 *
 * @example
 * // With fallback | 带 fallback
 * <For each={items} fallback={<EmptyState />}>
 *   {(item, index) => <ListItem key={item.id} item={item} index={index} />}
 * </For>
 *
 * @example
 * // With conditional gate like Show | 和 Show 一样增加条件门禁
 * <For each={items} when={isReady} fallback={<Loading />}>
 *   {(item) => <ListItem item={item} />}
 * </For>
 *
 * @example
 * // With wrapper element | 使用包装元素
 * <For each={items} wrapper={<ul className="list" />}>
 *   {(item) => <li>{item.name}</li>}
 * </For>
 *
 * @example
 * // With separator element | 使用分隔元素
 * <For each={items} separator={<hr />}>
 *   {(item) => <Item data={item} />}
 * </For>
 */
export function For<T>({
    each,
    when = true,
    children,
    keyExtractor,
    fallback = null,
    onShow,
    onFirstShow,
    onFallback,
    wrapper,
    separator,
    reverse,
}: ForProps<T>): ReactNode {
    const source = each ?? [];

    return Show({
        when: shouldRenderCondition(when) && source.length > 0,
        fallback,
        onShow,
        onFirstShow,
        onFallback,
        children: () => {
            const items = reverse ? [...source].reverse() : source;
            const elements = items.flatMap((item, i) => {
                const originalIndex = reverse ? source.length - 1 - i : i;
                const child = children(item, originalIndex, source);
                const childKey = isValidElement(child) ? child.key : null;
                const key = keyExtractor ? keyExtractor(item, originalIndex) : (childKey ?? originalIndex);
                const element = <Fragment key={key}>{child}</Fragment>;

                if (!separator || i === items.length - 1) {
                    return [element];
                }

                return [element, cloneElement(separator, { key: `separator-${key}` })];
            });

            return wrapper && isValidElement(wrapper) ? cloneElement(wrapper, {}, elements) : elements;
        },
    });
}
