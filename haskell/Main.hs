{-# LANGUAGE BangPatterns #-}

module Main (main) where

import Control.Concurrent (forkIO, newEmptyMVar, putMVar, takeMVar)
import Control.Exception (Exception, bracket, catch, throwIO)
import Control.Monad (forM, forM_, when)
import Control.Monad.ST (ST, runST)
import Data.Array.ST (STUArray, newArray_, readArray, writeArray)
import Data.IORef (atomicModifyIORef', newIORef, readIORef)
import Data.Int (Int64)
import System.Environment (getArgs)

modVal :: Int64
modVal = 1000000000039

-- ---------------------------------------------------------------------------
-- w1_pure_cpu
-- ---------------------------------------------------------------------------

fib :: Int64 -> Int64
fib n
  | n <= 1    = n
  | otherwise = fib (n - 1) + fib (n - 2)

isPrime :: Int64 -> Bool
isPrime n
  | n < 2          = False
  | n == 2         = True
  | n `rem` 2 == 0 = False
  | otherwise      = checkOdd 3
  where
    checkOdd !d
      | d * d > n      = True
      | n `rem` d == 0 = False
      | otherwise      = checkOdd (d + 2)

countPrimes :: Int64 -> Int64
countPrimes limit = go 2 0
  where
    go !n !cnt
      | n > limit = cnt
      | isPrime n = go (n + 1) (cnt + 1)
      | otherwise = go (n + 1) cnt

w1PureCpu :: Int64
w1PureCpu = go 0 start
  where
    !fib38 = fib 38
    !primeCount = countPrimes 500000
    !start = (fib38 * 131 + primeCount) `rem` modVal
    go !i !acc
      | i >= 1000000 = acc
      | otherwise    = go (i + 1) ((acc * 131 + i * 31 + 17) `rem` modVal)

runW1 :: IO ()
runW1 = putStrLn ("w1_pure_cpu=" ++ show w1PureCpu)

-- ---------------------------------------------------------------------------
-- w2_adt_memory
-- ---------------------------------------------------------------------------

data Tree = Leaf | Node !Int64 !Tree !Tree

buildTree :: Int64 -> Int64 -> Tree
buildTree !n !seed
  | n <= 0    = Leaf
  | otherwise =
      let !leftN     = (n - 1) `quot` 2
          !rightN    = n - 1 - leftN
          !v         = (seed * 131 + n * 17 + 29) `rem` modVal
          !leftSeed  = (seed * 31 + 7) `rem` modVal
          !rightSeed = (seed * 37 + 13) `rem` modVal
       in Node v (buildTree leftN leftSeed) (buildTree rightN rightSeed)

transformTree :: Tree -> Int64 -> Tree
transformTree Leaf !_depth = Leaf
transformTree (Node v l r) !depth =
  let !nv =
        if depth `rem` 2 == 0
          then (v * 3 + depth * 11 + 5) `rem` modVal
          else (v * 5 + depth * 7 + 13) `rem` modVal
   in Node nv (transformTree l (depth + 1)) (transformTree r (depth + 1))

foldTree :: Tree -> Int64 -> Int64
foldTree Leaf !acc = (acc * 131 + 1) `rem` modVal
foldTree (Node v l r) !acc =
  let !a1 = (acc * 131 + v + 17) `rem` modVal
      !a2 = foldTree l a1
   in foldTree r a2

w2AdtMemory :: Int64
w2AdtMemory =
  let !t0 = buildTree 200000 42
      !t1 = transformTree t0 0
   in foldTree t1 0

runW2 :: IO ()
runW2 = putStrLn ("w2_adt_memory=" ++ show w2AdtMemory)

-- ---------------------------------------------------------------------------
-- w3_buffer_scan
-- ---------------------------------------------------------------------------

w3BufferScan :: Int64
w3BufferScan = runST $ do
  let size = 1000000 :: Int
      newBuf :: Int -> ST s (STUArray s Int Int64)
      newBuf n = newArray_ (0, n - 1)
  buf <- newBuf size
  let pass1 !i
        | i >= size = return ()
        | otherwise = do
            let !ii = fromIntegral i :: Int64
                !val = (ii * 2654435761 + 1013904223) `rem` 1000000007
            writeArray buf i val
            pass1 (i + 1)
  let pass2 !i
        | i >= size = return ()
        | otherwise = do
            v <- readArray buf i
            let !ii = fromIntegral i :: Int64
                !val = (v * 7 + (ii `rem` 97) * 13 + 3) `rem` 1000000007
            writeArray buf i val
            pass2 (i + 1)
  let pass3 !i !acc
        | i >= size = return acc
        | otherwise = do
            v <- readArray buf i
            let !ii = fromIntegral i :: Int64
                !w = (ii `rem` 251) + 1
                !acc' = (acc * 131 + v * w + 17) `rem` modVal
            pass3 (i + 1) acc'
  pass1 0
  pass2 0
  pass3 0 0

runW3 :: IO ()
runW3 = putStrLn ("w3_buffer_scan=" ++ show w3BufferScan)

-- ---------------------------------------------------------------------------
-- w4_effect_concurrency
-- ---------------------------------------------------------------------------

data ComputeConfig = ComputeConfig
  { cfgMultiplier :: IO Int64
  , cfgBias       :: IO Int64
  }

data ResourceTracker = ResourceTracker
  { trAcquire  :: IO Int64
  , trRelease  :: IO Int64
  , trAcquired :: IO Int64
  , trReleased :: IO Int64
  }

data TaskRejected = TaskRejected !Int64 !Int64
  deriving (Show, Eq)

instance Exception TaskRejected

runTask :: ComputeConfig -> ResourceTracker -> Int64 -> IO Int64
runTask cfg tracker !tid =
  bracket (trAcquire tracker) (\_ -> trRelease tracker) (\_ -> do
    mult <- cfgMultiplier cfg
    bias <- cfgBias cfg
    let !start = (tid + 1) * mult + bias
        loop !k !x
          | k >= 500  = x
          | otherwise = loop (k + 1) ((x * 131 + k * 7 + tid + 17) `rem` modVal)
        !res = loop 0 start
    when (tid `rem` 5 == 0) $
      throwIO (TaskRejected tid ((res `rem` 997) + 1))
    return res
  ) `catch` \(TaskRejected errTid code) ->
      return ((code * 1009 + errTid * 29 + 7) `rem` modVal)

w4EffectConcurrency :: IO Int64
w4EffectConcurrency = do
  acqRef <- newIORef (0 :: Int64)
  relRef <- newIORef (0 :: Int64)
  let cfg = ComputeConfig
        { cfgMultiplier = return 37
        , cfgBias       = return 13
        }
      tracker = ResourceTracker
        { trAcquire  = atomicModifyIORef' acqRef (\n -> let !n' = n + 1 in (n', n'))
        , trRelease  = atomicModifyIORef' relRef (\n -> let !n' = n + 1 in (n', n'))
        , trAcquired = readIORef acqRef
        , trReleased = readIORef relRef
        }
  mvars <- forM [0 .. 63 :: Int64] $ \tid -> do
    mv <- newEmptyMVar
    _ <- forkIO $ do
      val <- runTask cfg tracker tid
      putMVar mv val
    return mv
  results <- forM mvars takeMVar
  acq <- trAcquired tracker
  rel <- trReleased tracker
  when (acq /= 64 || rel /= 64) $
    error ("ResourceTracker invariant violated: acq=" ++ show acq ++ " rel=" ++ show rel)
  let foldResults !acc []     = acc
      foldResults !acc (v:vs) = foldResults ((acc * 131 + v + 17) `rem` modVal) vs
      !initAcc = (acq * 1000003 + rel * 131) `rem` modVal
  return (foldResults initAcc results)

runW4 :: IO ()
runW4 = do
  checksum <- w4EffectConcurrency
  putStrLn ("w4_effect_concurrency=" ++ show checksum)

-- ---------------------------------------------------------------------------
-- main
-- ---------------------------------------------------------------------------

main :: IO ()
main = do
  args <- getArgs
  let targets = if null args then ["all"] else args
  forM_ targets $ \arg -> case arg of
    "w1"  -> runW1
    "w2"  -> runW2
    "w3"  -> runW3
    "w4"  -> runW4
    "all" -> runW1 >> runW2 >> runW3 >> runW4
    _     -> error ("Unknown workload: " ++ arg)
