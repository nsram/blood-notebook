-- Lean 4. No external packages are needed.
-- true means Book, false means Cancel.
def step (capacity n : Nat) (book : Bool) : Nat :=
  if book then
    if n < capacity then n + 1 else n
  else
    n - 1

-- A single action keeps a safe count within capacity.
theorem step_safe (capacity n : Nat) (book : Bool)
    (safe : n ≤ capacity) : step capacity n book ≤ capacity := by
  cases book
  · simp [step]
    omega
  · simp [step]
    split <;> omega

-- Run the actions from left to right.
def runBookings (capacity n : Nat) : List Bool → Nat
  | [] => n
  | a :: rest => runBookings capacity (step capacity n a) rest

-- The statement holds for any capacity and any finite list of actions.
theorem path_safe (capacity n : Nat) (actions : List Bool)
    (safe : n ≤ capacity) : runBookings capacity n actions ≤ capacity := by
  induction actions generalizing n with
  | nil => exact safe
  | cons a _rest ih => exact ih _ (step_safe capacity n a safe)

example : runBookings 2 0 [true, true, true] = 2 := by decide
