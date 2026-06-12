import { ref, type Ref, onMounted, onUnmounted } from 'vue';

interface SwipeOptions {
  threshold?: number;
  maxVerticalRatio?: number;
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
}

export function useSwipeGesture(elementRef: Ref<HTMLElement | null>, options: SwipeOptions = {}) {
  const {
    threshold = 50,
    maxVerticalRatio = 0.75,
    onSwipeLeft,
  } = options;

  const swiping = ref(false);
  const direction = ref<'left' | 'right' | null>(null);
  const distance = ref(0);

  let startX = 0;
  let startY = 0;
  let startTime = 0;

  function handleTouchStart(e: TouchEvent) {
    const touch = e.touches[0];
    startX = touch.clientX;
    startY = touch.clientY;
    startTime = Date.now();
    swiping.value = true;
    direction.value = null;
    distance.value = 0;
  }

  function handleTouchMove(e: TouchEvent) {
    if (!swiping.value) return;

    const touch = e.touches[0];
    const deltaX = touch.clientX - startX;
    const deltaY = touch.clientY - startY;
    const absDeltaX = Math.abs(deltaX);
    const absDeltaY = Math.abs(deltaY);

    // Check if vertical movement exceeds threshold ratio
    if (absDeltaY > absDeltaX * maxVerticalRatio) {
      // This is a vertical scroll, cancel swipe
      swiping.value = false;
      return;
    }

    // Only allow left swipe (negative deltaX)
    if (deltaX < 0) {
      distance.value = Math.min(absDeltaX, 150); // Cap at 150px
      direction.value = 'left';
    } else {
      distance.value = 0;
      direction.value = null;
    }
  }

  function handleTouchEnd() {
    if (!swiping.value) return;

    const elapsed = Date.now() - startTime;
    const velocity = distance.value / elapsed;

    // Trigger if distance > threshold OR velocity > 0.5 px/ms
    if ((distance.value > threshold || velocity > 0.5) && direction.value === 'left') {
      onSwipeLeft?.();
    }

    swiping.value = false;
    direction.value = null;
    distance.value = 0;
  }

  onMounted(() => {
    const el = elementRef.value;
    if (el) {
      el.addEventListener('touchstart', handleTouchStart, { passive: true });
      el.addEventListener('touchmove', handleTouchMove, { passive: true });
      el.addEventListener('touchend', handleTouchEnd, { passive: true });
    }
  });

  onUnmounted(() => {
    const el = elementRef.value;
    if (el) {
      el.removeEventListener('touchstart', handleTouchStart);
      el.removeEventListener('touchmove', handleTouchMove);
      el.removeEventListener('touchend', handleTouchEnd);
    }
  });

  return { swiping, direction, distance };
}
