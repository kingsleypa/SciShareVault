;; SciShareVault User Registry Contract
;; Clarity version: Clarity 1 compatible
;; Manages user registrations with usernames and IPFS profile metadata.

;; Error codes
(define-constant ERR-NOT-AUTHORIZED u300)
(define-constant ERR-ZERO-ADDRESS u301)
(define-constant ERR-INVALID-USERNAME u302)
(define-constant ERR-USERNAME-TAKEN u303)
(define-constant ERR-PAUSED u304)
(define-constant ERR-USER-NOT-FOUND u305)
(define-constant ERR-INVALID-IPFS-HASH u306)

;; Constants
(define-constant MAX-USERNAME-LENGTH u50) ;; Max length for usernames
(define-constant MAX-IPFS-HASH-LENGTH u46) ;; Standard IPFS hash length

;; Contract state variables
(define-data-var admin principal tx-sender)
(define-data-var paused bool false)

;; Data structure for user profiles
(define-map users
  { user: principal }
  { username: (string-ascii 50), ipfs-hash: (string-ascii 46), registered-at: uint })

;; Private helper: Check if caller is admin
(define-private (is-admin)
  (is-eq tx-sender (var-get admin)))

;; Private helper: Ensure contract is not paused
(define-private (ensure-not-paused)
  (asserts! (not (var-get paused)) (err ERR-PAUSED)))

;; Private helper: Validate principal is not zero address
(define-private (validate-address (addr principal))
  (asserts! (not (is-eq addr 'SP000000000000000000002Q6VF78)) (err ERR-ZERO-ADDRESS)))

;; Private helper: Validate username
(define-private (validate-username (username (string-ascii 50)))
  (asserts! (and (> (len username) u0) (<= (len username) MAX-USERNAME-LENGTH)) (err ERR-INVALID-USERNAME)))

;; Private helper: Validate IPFS hash
(define-private (validate-ipfs-hash (ipfs-hash (string-ascii 46)))
  (asserts! (and (> (len ipfs-hash) u0) (<= (len ipfs-hash) MAX-IPFS-HASH-LENGTH)) (err ERR-INVALID-IPFS-HASH)))

;; Admin: Transfer admin rights
(define-public (transfer-admin (new-admin principal))
  (begin
    (asserts! (is-admin) (err ERR-NOT-AUTHORIZED))
    (try! (validate-address new-admin))
    (var-set admin new-admin)
    (print { event: "admin-transferred", new-admin: new-admin })
    (ok true)))

;; Admin: Pause/unpause contract
(define-public (set-paused (pause bool))
  (begin
    (asserts! (is-admin) (err ERR-NOT-AUTHORIZED))
    (var-set paused pause)
    (print { event: "paused-updated", paused: pause })
    (ok pause)))

;; Public: Register a user
(define-public (register-user (username (string-ascii 50)) (ipfs-hash (string-ascii 46)))
  (begin
    (try! (ensure-not-paused))
    (try! (validate-username username))
    (try! (validate-ipfs-hash ipfs-hash))
    (asserts! (is-none (map-get? users { user: tx-sender })) (err ERR-USERNAME-TAKEN))
    (map-set users
      { user: tx-sender }
      { username: username, ipfs-hash: ipfs-hash, registered-at: block-height })
    (print { event: "user-registered", user: tx-sender, username: username, ipfs-hash: ipfs-hash })
    (ok true)))

;; Public: Update user profile
(define-public (update-profile (ipfs-hash (string-ascii 46)))
  (begin
    (try! (ensure-not-paused))
    (try! (validate-ipfs-hash ipfs-hash))
    (let ((user-profile (unwrap! (map-get? users { user: tx-sender }) (err ERR-USER-NOT-FOUND))))
      (map-set users
        { user: tx-sender }
        { username: (get username user-profile), ipfs-hash: ipfs-hash, registered-at: (get registered-at user-profile) })
      (print { event: "profile-updated", user: tx-sender, ipfs-hash: ipfs-hash })
      (ok true))))

;; Read-only: Get user profile
(define-read-only (get-user-profile (user principal))
  (match (map-get? users { user: user })
    profile (ok profile)
    (err ERR-USER-NOT-FOUND)))

;; Read-only: Get admin
(define-read-only (get-admin)
  (var-get admin))

;; Read-only: Is paused
(define-read-only (is-paused)
  (var-get paused))