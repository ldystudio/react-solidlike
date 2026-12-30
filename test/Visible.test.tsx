import { afterEach, describe, expect, mock, test } from "bun:test";
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { Visible } from "../src/Visible";

// 每个测试后清理
afterEach(() => {
    cleanup();
});

describe("Visible 组件", () => {
    const originalIO = globalThis.IntersectionObserver;

    afterEach(() => {
        globalThis.IntersectionObserver = originalIO;
    });

    describe("SSR 行为（无 IntersectionObserver）", () => {
        test("SSR 时直接渲染 children（降级处理）", () => {
            const html = renderToString(
                <Visible>
                    <div>Content</div>
                </Visible>
            );
            expect(html).toContain("Content");
        });

        test("SSR 时忽略 fallback", () => {
            const html = renderToString(
                <Visible fallback={<div>Loading</div>}>
                    <div>Content</div>
                </Visible>
            );
            expect(html).toContain("Content");
            expect(html).not.toContain("Loading");
        });

        test("SSR 时渲染复杂组件", () => {
            const html = renderToString(
                <Visible>
                    <div className="container">
                        <h1>Title</h1>
                        <p>Description</p>
                    </div>
                </Visible>
            );
            expect(html).toContain("Title");
            expect(html).toContain("Description");
        });
    });

    describe("Props 验证", () => {
        test("支持 rootMargin 属性", () => {
            const html = renderToString(
                <Visible rootMargin="100px">
                    <div>Content</div>
                </Visible>
            );
            expect(html).toContain("Content");
        });

        test("支持 threshold 属性", () => {
            const html = renderToString(
                <Visible threshold={0.5}>
                    <div>Content</div>
                </Visible>
            );
            expect(html).toContain("Content");
        });

        test("支持 threshold 数组", () => {
            const html = renderToString(
                <Visible threshold={[0, 0.5, 1]}>
                    <div>Content</div>
                </Visible>
            );
            expect(html).toContain("Content");
        });

        test("支持 once 属性", () => {
            const html = renderToString(
                <Visible once={false}>
                    <div>Content</div>
                </Visible>
            );
            expect(html).toContain("Content");
        });

        test("支持 renderWhenInvisible 属性", () => {
            const html = renderToString(
                <Visible renderWhenInvisible>
                    <div>Content</div>
                </Visible>
            );
            expect(html).toContain("Content");
        });

        test("支持 onVisibilityChange 回调", () => {
            const onVisibilityChange = mock(() => {});
            const html = renderToString(
                <Visible onVisibilityChange={onVisibilityChange}>
                    <div>Content</div>
                </Visible>
            );
            expect(html).toContain("Content");
        });
    });

    describe("嵌套使用", () => {
        test("支持嵌套 Visible 组件", () => {
            const html = renderToString(
                <Visible>
                    <div>
                        Outer
                        <Visible>
                            <span>Inner</span>
                        </Visible>
                    </div>
                </Visible>
            );
            expect(html).toContain("Outer");
            expect(html).toContain("Inner");
        });
    });

    describe("与其他组件配合", () => {
        test("在条件渲染中使用", () => {
            const show = true;
            const html = renderToString(
                <div>
                    {show && (
                        <Visible>
                            <span>Conditional Content</span>
                        </Visible>
                    )}
                </div>
            );
            expect(html).toContain("Conditional Content");
        });

        test("在列表中使用", () => {
            const items = ["a", "b", "c"];
            const html = renderToString(
                <div>
                    {items.map((item) => (
                        <Visible key={item}>
                            <span>{item}</span>
                        </Visible>
                    ))}
                </div>
            );
            expect(html).toContain("a");
            expect(html).toContain("b");
            expect(html).toContain("c");
        });
    });

    describe("典型使用场景", () => {
        test("图片懒加载场景", () => {
            const html = renderToString(
                <Visible fallback={<div className="placeholder" />}>
                    <img src="image.jpg" alt="test" />
                </Visible>
            );
            expect(html).toContain("img");
            expect(html).toContain("image.jpg");
        });

        test("重型组件懒加载", () => {
            function HeavyComponent() {
                return <div className="heavy">Heavy Content</div>;
            }
            const html = renderToString(
                <Visible>
                    <HeavyComponent />
                </Visible>
            );
            expect(html).toContain("Heavy Content");
        });
    });

    describe("客户端渲染行为", () => {
        test("renderWhenInvisible 为 true 时不可见也渲染 children", async () => {
            globalThis.IntersectionObserver = class {
                observe() {}
                disconnect() {}
            } as unknown as typeof IntersectionObserver;

            const { rerender } = render(
                <Visible fallback={<span data-testid="fallback">Loading</span>}>
                    <span data-testid="content">Content</span>
                </Visible>
            );

            await waitFor(() => {
                expect(screen.getByTestId("fallback")).toBeTruthy();
            });
            expect(screen.queryByTestId("content")).toBeNull();

            rerender(
                <Visible renderWhenInvisible fallback={<span data-testid="fallback">Loading</span>}>
                    <span data-testid="content">Content</span>
                </Visible>
            );

            await waitFor(() => {
                expect(screen.getByTestId("content")).toBeTruthy();
            });
            expect(screen.queryByTestId("fallback")).toBeNull();
        });

        test("客户端渲染时包含 wrapper div", async () => {
            render(
                <Visible fallback={<span data-testid="fallback">Loading</span>}>
                    <span data-testid="content">Content</span>
                </Visible>
            );

            // 等待客户端渲染完成
            await waitFor(() => {
                // 客户端渲染后应该有 wrapper div
                const wrapper = document.querySelector("div");
                expect(wrapper).toBeTruthy();
            });
        });

        test("不支持 IntersectionObserver 时直接渲染 children", async () => {
            // 删除 IntersectionObserver 模拟不支持的环境
            // @ts-expect-error 测试需要删除 IntersectionObserver
            delete globalThis.IntersectionObserver;

            render(
                <Visible fallback={<span data-testid="fallback">Loading</span>}>
                    <span data-testid="content">Content</span>
                </Visible>
            );

            // 不支持时应该直接渲染 children
            await waitFor(() => {
                expect(screen.getByTestId("content")).toBeTruthy();
            });
        });

        test("进入视口时渲染 children 并触发 onVisibilityChange", async () => {
            const onVisibilityChange = mock(() => {});
            let ioCallback: (entries: IntersectionObserverEntry[]) => void = () => {};
            let disconnectCalled = false;

            globalThis.IntersectionObserver = class {
                constructor(callback: (entries: IntersectionObserverEntry[]) => void) {
                    ioCallback = callback;
                }
                observe() {}
                disconnect() {
                    disconnectCalled = true;
                }
            } as unknown as typeof IntersectionObserver;

            render(
                <Visible
                    once
                    onVisibilityChange={onVisibilityChange}
                    fallback={<span data-testid="fallback">Loading</span>}
                >
                    <span data-testid="content">Content</span>
                </Visible>
            );

            // 初始不可见：渲染 fallback
            await waitFor(() => {
                expect(screen.getByTestId("fallback")).toBeTruthy();
            });

            // 手动触发进入视口
            await act(async () => {
                ioCallback([{ isIntersecting: true } as IntersectionObserverEntry]);
            });

            expect(screen.getByTestId("content")).toBeTruthy();
            expect(screen.queryByTestId("fallback")).toBeNull();
            expect(onVisibilityChange).toHaveBeenCalledWith(true);
            expect(disconnectCalled).toBe(true);
        });

        test("once=false 时离开视口恢复 fallback", async () => {
            let ioCallback: (entries: IntersectionObserverEntry[]) => void = () => {};

            globalThis.IntersectionObserver = class {
                constructor(callback: (entries: IntersectionObserverEntry[]) => void) {
                    ioCallback = callback;
                }
                observe() {}
                disconnect() {}
            } as unknown as typeof IntersectionObserver;

            render(
                <Visible once={false} fallback={<span data-testid="fallback">Loading</span>}>
                    <span data-testid="content">Content</span>
                </Visible>
            );

            await waitFor(() => {
                expect(screen.getByTestId("fallback")).toBeTruthy();
            });

            // 进入视口
            await act(async () => {
                ioCallback([{ isIntersecting: true } as IntersectionObserverEntry]);
            });
            expect(screen.getByTestId("content")).toBeTruthy();

            // 离开视口（once=false 时恢复 fallback）
            await act(async () => {
                ioCallback([{ isIntersecting: false } as IntersectionObserverEntry]);
            });
            expect(screen.queryByTestId("content")).toBeNull();
            expect(screen.getByTestId("fallback")).toBeTruthy();
        });

        test("onVisibilityChange 回调类型正确", () => {
            const onVisibilityChange = mock((_isVisible: boolean) => {});

            // 验证 onVisibilityChange 可以作为 prop 传递
            const html = renderToString(
                <Visible onVisibilityChange={onVisibilityChange}>
                    <span>Content</span>
                </Visible>
            );
            expect(html).toContain("Content");
        });
    });
});
