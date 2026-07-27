import { type ReactNode, useRef } from "react";
import { resolveNode, shouldRenderCondition } from "./utils";

export interface ShowProps<T> {
    /** Condition expression, renders children when truthy | 条件表达式，为真时渲染 children */
    when: T;
    /** Content to render when condition is truthy | 条件为真时渲染的内容 */
    children: ReactNode | ((value: NonNullable<T>) => ReactNode);
    /** Fallback content when condition is falsy | 条件为假时渲染的备选内容 */
    fallback?: ReactNode | (() => ReactNode);
    /** Callback when condition is truthy (called before rendering children) | 条件为真时的回调（在渲染 children 之前调用） */
    onShow?: () => void;
    /** Callback when condition is truthy for the first time | 条件首次为真时的回调 */
    onFirstShow?: () => void;
    /** Callback when condition is falsy (called before rendering fallback) | 条件为假时的回调（在渲染 fallback 之前调用） */
    onFallback?: () => void;
}

/**
 * Conditional rendering component, replaces ternary expressions in JSX
 *
 * 条件渲染组件，用于替代 JSX 中的三元表达式
 *
 * @example
 * // Basic usage | 基础用法
 * <Show when={isLoggedIn}>
 *   <UserProfile />
 * </Show>
 *
 * @example
 * // With fallback | 带 fallback
 * <Show when={isLoggedIn} fallback={<LoginButton />}>
 *   <UserProfile />
 * </Show>
 *
 * @example
 * // Using render props for type-safe value access | 使用 render props 获取类型安全的值
 * <Show when={user}>
 *   {(user) => <UserProfile name={user.name} />}
 * </Show>
 *
 * @example
 * // With callbacks for side effects | 带回调用于副作用
 * <Show when={isAuthenticated} onShow={() => track('dashboard_show')} fallback={<Loading />} onFallback={() => navigate('/login')}>
 *   <Dashboard />
 * </Show>
 */
export function Show<T>(props: ShowProps<T>): ReactNode {
    return props.onFirstShow ? <WithOnFirstShow {...props} onFirstShow={props.onFirstShow} /> : renderShow(props);
}

function WithOnFirstShow<T>({ onFirstShow, ...props }: ShowProps<T> & { onFirstShow: () => void }): ReactNode {
    const hasShown = useRef(false);

    return renderShow({
        ...props,
        onShow: () => {
            props.onShow?.();
            if (!hasShown.current) {
                hasShown.current = true;
                onFirstShow();
            }
        },
    });
}

function renderShow<T>({ when, children, fallback = null, onShow, onFallback }: ShowProps<T>): ReactNode {
    if (!shouldRenderCondition(when)) {
        onFallback?.();
        return resolveNode(fallback);
    }

    onShow?.();

    if (typeof children === "function") {
        return children(when as NonNullable<T>);
    }

    return children;
}
